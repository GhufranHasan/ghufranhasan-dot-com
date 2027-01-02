begin;
-- Keep the compact intake and existing qualified leads intact. New detailed
-- applications use the same two durable delivery flags as free reviews.
alter table public.audit_requests
  drop constraint if exists audit_request_intake_scope,
  add constraint audit_request_intake_scope check (
    (((review_owner_pending is null and review_confirmation_pending is null)
        or (review_owner_pending is not null and review_confirmation_pending is not null
          and engagement_intent is not null and what_tried is not null and implementation_budget is not null))
      and name is not null and website_url is not null and business_type is not null
      and main_problem is not null and desired_outcome is not null and timeline is not null)
    or
    (review_owner_pending is not null and review_confirmation_pending is not null
      and engagement_intent is not distinct from 'Free Funnel Review'
      and name is null and business_type is null and main_problem is null
      and desired_outcome is null and timeline is null and agency_service is null
      and average_client_value is null and current_lead_source is null
      and traffic_snapshot is null and desired_website_action is null
      and implementation_budget is null and what_tried is null)
  );

create schema if not exists gh_privacy;
revoke all on schema gh_privacy from public, anon, authenticated, service_role;

create table public.consent_receipts (
  id uuid primary key default gen_random_uuid(),
  recorded_at timestamptz not null default now(),
  notice_version date not null,
  source text not null check (source in ('signal','banner','preferences')),
  action text not null check (action in ('choose','withdraw')),
  signal text not null check (signal in ('none','gpc','dnt','unavailable')),
  analytics boolean not null,
  attribution boolean not null,
  check (not attribution or analytics),
  check (not analytics or signal='none')
);
create index consent_receipt_age on public.consent_receipts(recorded_at);
alter table public.consent_receipts enable row level security;
revoke all on public.consent_receipts from public, anon, authenticated, service_role;
grant insert(notice_version,source,action,signal,analytics,attribution), select(id)
  on public.consent_receipts to service_role;

create table gh_privacy.intake (
  source text not null, recipient text not null, request_id uuid not null,
  at_time timestamptz not null default now(),
  primary key (recipient, request_id)
);
create index intake_source_window on gh_privacy.intake(source, at_time);
create index intake_recipient_window on gh_privacy.intake(recipient, at_time);
create index intake_expiry on gh_privacy.intake(at_time);
alter table gh_privacy.intake enable row level security;

-- Serialize each pair of sliding windows in a fixed lock order. A repeat
-- submission uses the original allowance and must still match the lead.
create function public.gh_intake_limit(p_source text, p_recipient text, p_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare until_time timestamptz;
begin
  if p_source !~ '^[0-9a-f]{64}$' or p_recipient !~ '^[0-9a-f]{64}$' or p_id is null
    then raise exception 'Invalid intake reference'; end if;
  perform pg_advisory_xact_lock(18505,hashtext(p_source));
  perform pg_advisory_xact_lock(18506,hashtext(p_recipient));
  if exists (select from gh_privacy.intake where recipient=p_recipient and request_id=p_id)
    then return 0; end if;
  select max(expiry) into until_time from (
    select min(at_time) + interval '10 minutes' as expiry from gh_privacy.intake
      where source=p_source and at_time>now()-interval '10 minutes' having count(*) >= 10
    union all
    select min(at_time) + interval '1 hour' from gh_privacy.intake
      where recipient=p_recipient and at_time>now()-interval '1 hour' having count(*) >= 2
  ) limits;
  if until_time is not null then return greatest(1,ceil(extract(epoch from until_time-now()))::int); end if;
  insert into gh_privacy.intake(source,recipient,request_id) values(p_source,p_recipient,p_id);
  return 0;
end $$;
revoke all on function public.gh_intake_limit(text,text,uuid) from public, anon, authenticated;
grant execute on function public.gh_intake_limit(text,text,uuid) to service_role;

-- Private owner operations only. Never expose names, addresses or enquiry
-- contents in the case ledger. A hold or newer activity invalidates approval.
create table gh_privacy.lead_controls (
  lead_id uuid primary key references public.audit_requests(id) on delete cascade,
  last_contact timestamptz, on_hold boolean not null default false
);
create view gh_privacy.review_due as
  select a.id, greatest(a.created_at,a.updated_at,c.last_contact) as last_activity
  from public.audit_requests a left join gh_privacy.lead_controls c on c.lead_id=a.id
  where a.status in ('new','reviewed','audit_sent','not_fit')
    and not coalesce(c.on_hold,false)
    and a.review_confirmation_pending is not true and a.review_owner_pending is not true
    and greatest(a.created_at,a.updated_at,c.last_contact) < now()-interval '90 days';

create table gh_privacy.cases (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null, reason text not null check(reason in ('expiry','request')),
  requested_at timestamptz not null default now(), due_at timestamptz not null,
  verified_at timestamptz, removed_at timestamptz, completed_at timestamptz,
  mail_checked boolean not null default false, exports_checked boolean not null default false,
  providers_checked boolean not null default false, restore_guard_saved boolean not null default false,
  check (due_at >= requested_at),
  check (completed_at is null or (removed_at is not null and mail_checked and exports_checked
    and providers_checked and restore_guard_saved))
);

create function gh_privacy.remove_lead(p_case uuid, p_expected_activity timestamptz)
returns boolean language plpgsql set search_path = '' as $$
declare ticket gh_privacy.cases; lead public.audit_requests; control gh_privacy.lead_controls;
begin
  select * into ticket from gh_privacy.cases where id=p_case for update;
  if not found or ticket.removed_at is not null or ticket.verified_at is null
     or ticket.verified_at>now() then return false; end if;
  select * into lead from public.audit_requests where id=ticket.lead_id for update;
  if not found then return false; end if;
  select * into control from gh_privacy.lead_controls where lead_id=ticket.lead_id for update;
  if control.on_hold or greatest(lead.created_at,lead.updated_at,control.last_contact)
       is distinct from p_expected_activity
     or (ticket.reason='expiry' and not exists(select from gh_privacy.review_due where id=ticket.lead_id))
     then return false; end if;
  delete from public.audit_requests where id=ticket.lead_id;
  update gh_privacy.cases set removed_at=now() where id=p_case;
  return true;
end $$;

create function gh_privacy.cleanup() returns void language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(18504,301);
  delete from gh_reader.pending where created_at < now()-interval '24 hours'
    and (leased_until is null or leased_until < now());
  delete from public.consent_receipts where recorded_at < now()-interval '180 days';
  delete from gh_privacy.intake where at_time < now()-interval '1 hour';
  delete from gh_privacy.cases where completed_at < now()-interval '180 days';
end $$;
revoke all on all tables in schema gh_privacy from public, anon, authenticated, service_role;
revoke all on all functions in schema gh_privacy from public, anon, authenticated, service_role;

-- Enable Cron in Supabase before rollout. No lead deletion is scheduled.
do $$
begin
  if exists(select from pg_extension where extname='pg_cron') then
    perform cron.schedule('gh-privacy-expiry','17 * * * *','select gh_privacy.cleanup()');
  else
    raise notice 'Enable Cron and schedule gh_privacy.cleanup() before launch';
  end if;
end $$;
notify pgrst, 'reload schema';
commit;
