-- Research workspace ("Ask a question"): saved conversations and their messages.
-- Users read their own rows; all writes go through the server with the service role.

create table if not exists public.research_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null default 'New question',
  citation_style text not null default 'apa' check (citation_style in ('apa', 'harvard', 'chicago', 'mla', 'ieee')),
  -- Uploaded documents' extracted text: [{ name, words, text }]. Owner-only, deleted with the chat.
  documents jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists research_chats_user_updated_idx on public.research_chats (user_id, updated_at desc);

create table if not exists public.research_messages (
  id uuid primary key default gen_random_uuid(),
  chat_id uuid not null references public.research_chats(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  -- Assistant replies: kind (answer | clarify) and checked sources with their labels.
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists research_messages_chat_idx on public.research_messages (chat_id, created_at);
create index if not exists research_messages_user_month_idx on public.research_messages (user_id, role, created_at desc);

alter table public.research_chats enable row level security;
alter table public.research_messages enable row level security;
create policy "research_chats: owner reads" on public.research_chats for select using (auth.uid() = user_id);
create policy "research_messages: owner reads" on public.research_messages for select using (auth.uid() = user_id);
revoke insert, update, delete on public.research_chats from anon, authenticated;
revoke insert, update, delete on public.research_messages from anon, authenticated;
