-- Run once as a migration on the target Supabase project.
begin;
-- Existing addresses are not evidence of double opt-in for Conversion Notes.
alter table public.newsletter_subscribers add column if not exists conversion_notes_confirmed_at timestamptz;

create schema if not exists gh_reader;
revoke all on schema gh_reader from public, anon, authenticated;

create table gh_reader.pending (
  digest text primary key,
  email text not null,
  source_hash text not null,
  created_at timestamptz not null default now(),
  lease uuid,
  leased_until timestamptz
);
create index gh_pending_created on gh_reader.pending (created_at);
create index gh_pending_email on gh_reader.pending (email);
create index gh_pending_source on gh_reader.pending (source_hash);
alter table gh_reader.pending enable row level security;
revoke all on gh_reader.pending from public, anon, authenticated;

create function public.gh_reader_request(p_digest text, p_email text, p_source text)
returns text language plpgsql security definer set search_path = '' as $$
begin
  -- A small, bounded critical section protects quotas across serverless workers.
  perform pg_advisory_xact_lock(18504, 301);
  delete from gh_reader.pending where created_at < now() - interval '24 hours';
  if (select count(*) from gh_reader.pending where created_at > now() - interval '1 minute') >= 40
     or (select count(*) from gh_reader.pending where source_hash=p_source
          and created_at > now() - interval '1 hour') >= 20 then
    return 'limited';
  end if;
  if exists(select from public.newsletter_subscribers where lower(email)=p_email
            and (status <> 'active' or conversion_notes_confirmed_at is not null))
    or exists(select from gh_reader.pending where email=p_email and created_at>now()-interval '2 minutes')
    or (select count(*) from gh_reader.pending where email=p_email
        and created_at > now() - interval '1 hour') >= 3 then
    return 'recent';
  end if;
  insert into gh_reader.pending(digest,email,source_hash) values (p_digest,p_email,p_source);
  return 'send';
end $$;

create function public.gh_reader_claim(p_digest text, p_lease uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare
  target text;
begin
  -- Serialize competing confirmations, including two distinct links to the same inbox.
  perform pg_advisory_xact_lock(18504, 301);
  select email into target from gh_reader.pending
    where digest=p_digest and created_at > now()-interval '1 hour';
  if target is null or p_lease is null or exists(
    select from gh_reader.pending where email=target and leased_until>now()
  ) or exists(
    select from public.newsletter_subscribers where lower(email)=target
      and (status <> 'active' or conversion_notes_confirmed_at is not null)
  ) then
    return null;
  end if;
  update gh_reader.pending set lease=p_lease, leased_until=now()+interval '90 seconds'
    where digest=p_digest;
  return target;
end
$$;

create function public.gh_reader_finish(p_digest text, p_lease uuid, p_done boolean, p_suppressed boolean default false)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  target text;
begin
  perform pg_advisory_xact_lock(18504, 301);
  if p_lease is null then
    -- The confirmation provider rejected a new request.
    delete from gh_reader.pending where digest=p_digest and lease is null;
  elsif p_done then
    select email into target from gh_reader.pending where digest=p_digest and lease=p_lease;
    if target is null then return false; end if;
    if not p_suppressed then
      update public.newsletter_subscribers
        set conversion_notes_confirmed_at=now(), updated_at=now()
        where lower(email)=target and status='active';
      if not found and not exists(
        select from public.newsletter_subscribers where lower(email)=target
      ) then
        insert into public.newsletter_subscribers(email,source,status,conversion_notes_confirmed_at)
          values(target, 'conversion_notes', 'active', now())
          on conflict(email) do nothing;
      end if;
    end if;
    delete from gh_reader.pending where email=target;
  else
    update gh_reader.pending set lease=null, leased_until=null where digest=p_digest and lease=p_lease;
  end if;
  return found;
end $$;

revoke all on function public.gh_reader_request(text,text,text),
  public.gh_reader_claim(text,uuid), public.gh_reader_finish(text,uuid,boolean,boolean)
  from public, anon, authenticated;
grant execute on function public.gh_reader_request(text,text,text),
  public.gh_reader_claim(text,uuid), public.gh_reader_finish(text,uuid,boolean,boolean) to service_role;
notify pgrst, 'reload schema';
commit;
