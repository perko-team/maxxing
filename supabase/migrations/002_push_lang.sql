-- Language of the reminder text ('en' or 'he'). Safe to run more than once.
alter table public.push_subscriptions add column if not exists lang text not null default 'en';
