create table if not exists public.home_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('shopping', 'stock', 'task', 'expense')),
  title text not null check (char_length(title) between 1 and 120),
  category text,
  quantity text,
  due_on date,
  amount_cents integer check (amount_cents between 1 and 100000000),
  recurring text not null default 'none' check (recurring in ('none', 'weekly', 'monthly', 'quarterly', 'yearly')),
  anchor_day smallint check (anchor_day between 1 and 31),
  done boolean not null default false,
  notify boolean not null default false,
  guide_id uuid references public.guides(id) on delete set null,
  last_completed_at timestamptz,
  revision integer not null default 0,
  check (kind not in ('task', 'expense') or due_on is not null),
  check ((kind = 'expense') = (amount_cents is not null)),
  check (kind = 'task' or recurring = 'none')
);
create index if not exists home_items_by_user on public.home_items (user_id, kind, due_on);
create unique index if not exists home_pending_shopping_name
  on public.home_items (user_id, lower(title)) where kind = 'shopping' and not done;

create table if not exists public.premium_subscriptions (
  provider_id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id text not null,
  status text not null,
  ends_at timestamptz not null,
  cancel_at_period_end boolean not null default false,
  event_time bigint not null
);
create index if not exists premium_subscriptions_by_user on public.premium_subscriptions (user_id);

alter table public.home_items enable row level security;
alter table public.premium_subscriptions enable row level security;
