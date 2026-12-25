-- Automatic quality checks (25 Dec 2026). One row per finished document: reference matches in
-- OpenAlex, banned vocabulary, dashes, placeholders and the AI's own quality gate result.
-- Read by the Auditor; holds no names, emails or document text beyond unmatched reference entries.
-- Only the server reads or writes this table: row level security is on, with no policies.
create table if not exists public.document_quality (
  id uuid primary key default gen_random_uuid(),
  document_id text not null,
  document_type text,
  preview boolean not null default false,
  report jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists document_quality_created_idx on public.document_quality (created_at desc);
alter table public.document_quality enable row level security;
