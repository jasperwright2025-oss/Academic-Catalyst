-- Review list for institution guidelines that clients uploaded on paid documents (29 Dec 2026).
-- The Auditor reads it in its morning run and skips the step when nothing is pending.
-- Server-only: RLS on, no policies. No client names or contact details are stored.
create table if not exists public.guideline_reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  job_id uuid,
  institution text not null default '',
  document_type text not null check (document_type in ('proposal', 'dissertation')),
  guidelines text not null,
  text_hash text not null,
  status text not null default 'pending' check (status in ('pending', 'drafted', 'approved', 'rejected', 'duplicate')),
  reviewed_at timestamptz,
  review_note text
);
alter table public.guideline_reviews enable row level security;
create unique index if not exists guideline_reviews_text_once on public.guideline_reviews (text_hash);
create index if not exists guideline_reviews_pending on public.guideline_reviews (status) where status = 'pending';
