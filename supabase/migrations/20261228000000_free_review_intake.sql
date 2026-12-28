-- A compact request has no qualification answers. Keep existing records, grants
-- and RLS intact, including the original required columns for all other requests.
begin;

alter table public.audit_requests
  add column if not exists review_owner_pending boolean,
  add column if not exists review_confirmation_pending boolean;

alter table public.audit_requests
  drop constraint if exists audit_request_intake_scope,
  add constraint audit_request_intake_scope check (
    (review_owner_pending is null and review_confirmation_pending is null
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
  ),
  alter column name drop not null,
  alter column website_url drop not null,
  alter column business_type drop not null,
  alter column main_problem drop not null,
  alter column desired_outcome drop not null,
  alter column timeline drop not null;

notify pgrst, 'reload schema';
commit;
