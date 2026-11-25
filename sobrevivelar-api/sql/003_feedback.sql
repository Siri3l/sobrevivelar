create table if not exists chat_feedback (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references chat_messages(id) on delete cascade,
  user_id uuid not null,
  rating text not null check (rating in ('useful','not_useful','unsafe')),
  comment text,
  created_at timestamptz not null default now(),
  unique (message_id, user_id)
);
create index if not exists chat_feedback_rating_idx on chat_feedback(rating, created_at desc);
alter table chat_feedback enable row level security;
