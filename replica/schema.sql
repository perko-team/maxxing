create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  timezone text not null default 'UTC',
  goals text[] not null default '{}',
  plan text not null default 'free' check (plan in ('free','pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  photo_paths text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('pending','analyzing','done','rejected','failed')),
  reject_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on scans (user_id, created_at desc);

create table analyses (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid not null unique references scans(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  overall_score int not null check (overall_score between 1 and 100),
  perceived_age int check (perceived_age between 5 and 100),
  symmetry int check (symmetry between 1 and 100),
  skin_health int check (skin_health between 1 and 100),
  strengths jsonb not null default '[]',
  weaknesses jsonb not null default '[]',
  raw_json jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on analyses (user_id, created_at desc);

create table routines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  analysis_id uuid not null references analyses(id) on delete cascade,
  steps jsonb not null default '[]',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on routines (user_id, active);
create index on routines (analysis_id);

create table daily_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  routine_id uuid not null references routines(id) on delete cascade,
  task_date date not null,
  category text not null,
  text text not null,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on daily_tasks (user_id, task_date);
create index on daily_tasks (routine_id);

create table chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on chat_messages (user_id, created_at);

-- Row level security: users see only their own rows
alter table profiles enable row level security;
create policy own_profile on profiles using (id = auth.uid()) with check (id = auth.uid());
do $$ declare t text; begin
  foreach t in array array['scans','analyses','routines','daily_tasks','chat_messages'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy own_rows on %I using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Storage: private bucket 'selfies', path prefix {user_id}/
-- policy: (storage.foldername(name))[1] = auth.uid()::text
