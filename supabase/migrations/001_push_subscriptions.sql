-- Daily reminder subscriptions for Glow Lab web push.
-- Stores only the push address and keys, the chosen local time and time zone, and the plan name for the message.
-- No photos, quiz answers or scores.
create table if not exists public.push_subscriptions (
  endpoint     text primary key,
  p256dh       text not null,
  auth         text not null,
  remind_at    text not null check (remind_at ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  tz           text not null,
  plan_name    text,
  last_sent_on date,
  created_at   timestamptz not null default now()
);

-- Row level security on with no policies: nobody can read or write from a browser.
-- Only the server (service role key) and the edge function touch this table.
alter table public.push_subscriptions enable row level security;
