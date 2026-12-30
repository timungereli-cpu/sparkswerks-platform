-- Who may use the app. A row here is what lets a signed-in account past the
-- sign-in screen; an account with no row is turned away. Rows are written only
-- by the `team` edge function (service role), never from the browser.

create table public.team_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  role text not null default 'technician' check (role in ('admin', 'technician')),
  must_change_password boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.team_members enable row level security;

-- Each person can read their own row. Everything else goes through the edge function.
create policy "read own membership" on public.team_members
  for select to authenticated
  using (user_id = (select auth.uid()));

-- One-time code that lets the owner create the first administrator account.
-- No policies: only the service role can read it. The row is deleted once used.
create table public.setup_codes (
  code_hash text primary key,
  created_at timestamptz not null default now()
);

alter table public.setup_codes enable row level security;
