begin;

create table if not exists public.site_social_settings (
  id text primary key default 'global' check (id = 'global'),
  show_social_links boolean not null default true,
  show_more_links boolean not null default true,
  visibility jsonb not null default '{"linkedin":true,"instagram":true,"facebook":true,"email":true,"x":true,"substack":true,"tiktok":true,"medium":true,"threads":true}'::jsonb,
  version integer not null default 1 check (version >= 1),
  updated_at timestamptz not null default now(),
  constraint social_visibility_shape check (
    jsonb_typeof(visibility) = 'object'
    and visibility ?& array['linkedin','instagram','facebook','email','x','substack','tiktok','medium','threads']
    and (visibility - array['linkedin','instagram','facebook','email','x','substack','tiktok','medium','threads']) = '{}'::jsonb
    and not jsonb_path_exists(visibility, '$.* ? (@.type() != "boolean")')
  )
);

alter table public.site_social_settings enable row level security;
revoke all on public.site_social_settings from public, anon, authenticated, service_role;
grant usage on schema public to service_role;
grant select, update on public.site_social_settings to service_role;

insert into public.site_social_settings (id) values ('global') on conflict (id) do nothing;

commit;
