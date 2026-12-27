-- Pre-delivery audit (27 Dec 2026). Run this BEFORE merging the pull request.
-- 1. generation_jobs.audit keeps the state of the audit between steps (server only, like the rest of the table).
-- 2. A document that cannot pass the audit gets the status 'held' until a person has dealt with it.
alter table public.generation_jobs add column if not exists audit jsonb;
alter table public.generation_jobs drop constraint if exists generation_jobs_status_check;
alter table public.generation_jobs add constraint generation_jobs_status_check
  check (status = any (array['queued'::text, 'running'::text, 'done'::text, 'failed'::text, 'held'::text]));
