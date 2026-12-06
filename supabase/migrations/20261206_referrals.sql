-- Referrals (6 Dec 2026). A student shares their Topic Validator score with a personal link.
-- When a friend signs up through it and runs their first planning tool, the sharer earns one
-- extra free proposal preview. Caps (in code): 3 rewards per sharer and 5 in total a month.
-- Only the server reads or writes these tables: row level security is on, with no policies.

alter table public.subscriptions add column if not exists bonus_previews integer not null default 0;

create table if not exists public.referral_codes (
  user_id uuid primary key references public.users(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
alter table public.referral_codes enable row level security;

create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references public.users(id) on delete cascade,
  referred_id uuid not null unique references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  check (referrer_id <> referred_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id, rewarded_at);
create index if not exists referrals_rewarded_idx on public.referrals (rewarded_at);
alter table public.referrals enable row level security;
