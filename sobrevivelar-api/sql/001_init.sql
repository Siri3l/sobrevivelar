create extension if not exists vector;
create extension if not exists pgcrypto;

create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists guides (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id),
  title text not null,
  summary text,
  body text not null,                       -- markdown; títulos (#) viram seções
  risk_level text not null default 'low' check (risk_level in ('low','medium','high')),
  status text not null default 'draft' check (status in ('draft','in_review','published','archived')),
  version int not null default 1,
  reviewed_by uuid,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists guide_chunks (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references guides(id) on delete cascade,
  guide_version int not null,
  chunk_index int not null,
  section text,
  content text not null,
  content_hash text not null,
  token_count int,
  has_safety_warning boolean not null default false,
  tsv tsvector generated always as (to_tsvector('portuguese', content)) stored,
  embedding vector(768),                    -- deve igualar EMBED_DIMS
  unique (guide_id, guide_version, chunk_index)
);
create index if not exists guide_chunks_tsv_idx on guide_chunks using gin (tsv);
create index if not exists guide_chunks_emb_idx on guide_chunks using hnsw (embedding vector_cosine_ops);

create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  created_at timestamptz not null default now()
);
create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references chat_sessions(id) on delete cascade,
  role text not null check (role in ('user','assistant')),
  content text not null,
  citations jsonb not null default '[]',
  risk_level text,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_session_idx on chat_messages(session_id, created_at);

-- métricas agregadas: não guarda o texto da consulta
create table if not exists search_logs (
  id bigserial primary key,
  query_len int, result_count int, low_confidence boolean, latency_ms int,
  created_at timestamptz not null default now()
);

-- Bloqueia acesso direto pela API pública do Supabase; o acesso é feito só por esta API.
alter table guides enable row level security;
alter table guide_chunks enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;
alter table search_logs enable row level security;

create or replace function hybrid_search(q_text text, q_emb vector(768), k int default 8)
returns table (chunk_id uuid, guide_id uuid, title text, section text, content text,
               risk_level text, has_safety_warning boolean, score float8, sim float8, lexical_hit boolean)
language sql stable as $$
with lexical as (
  select c.id, row_number() over (order by ts_rank_cd(c.tsv, q) desc) as rnk
  from guide_chunks c
  join guides g on g.id = c.guide_id and g.version = c.guide_version,
       websearch_to_tsquery('portuguese', q_text) q
  where g.status = 'published' and c.tsv @@ q
  order by ts_rank_cd(c.tsv, q) desc limit 20
), semantic as (
  select c.id, row_number() over (order by c.embedding <=> q_emb) as rnk
  from guide_chunks c
  join guides g on g.id = c.guide_id and g.version = c.guide_version
  where g.status = 'published'
  order by c.embedding <=> q_emb limit 20
), fused as (
  select coalesce(l.id, s.id) as id,
         coalesce(1.0 / (60 + l.rnk), 0) + coalesce(1.0 / (60 + s.rnk), 0) as score,
         (l.id is not null) as lexical_hit
  from lexical l full outer join semantic s on s.id = l.id
)
select c.id, g.id, g.title, c.section, c.content, g.risk_level, c.has_safety_warning,
       f.score::float8, (1 - (c.embedding <=> q_emb))::float8, f.lexical_hit
from fused f
join guide_chunks c on c.id = f.id
join guides g on g.id = c.guide_id
order by f.score desc
limit k;
$$;
