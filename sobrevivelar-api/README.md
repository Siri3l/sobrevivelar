# SobreviveLar API — busca híbrida + chatbot RAG (MVP)

Backend NestJS + Supabase PostgreSQL (FTS + pgvector), conforme a Proposta Técnica de IA.

## Como rodar
1. Crie um projeto no Supabase e copie `.env.example` para `.env` (preencha `DATABASE_URL`, `SUPABASE_JWT_SECRET`, `ADMIN_API_KEY`, `GEMINI_API_KEY`).
2. `npm install`
3. `npm run migrate` (cria tabelas, índices e a função `hybrid_search`) e, para testar, `npm run seed` (2 guias de exemplo).
4. `npm run dev`
5. Indexe os guias: `curl -X POST localhost:3000/api/admin/guides/reindex -H "x-admin-key: SUA_CHAVE"`

## Endpoints
| Método | Rota | Auth |
|---|---|---|
| GET | /api/guides, /api/guides/:id | pública |
| POST | /api/search `{query, limit?}` | Bearer (JWT Supabase) |
| POST | /api/chat/messages `{message, session_id?}` | Bearer |
| GET | /api/chat/sessions, /api/chat/sessions/:id | Bearer |
| DELETE | /api/chat/sessions/:id | Bearer |
| POST | /api/chat/messages/:id/feedback `{rating: useful\|not_useful\|unsafe, comment?}` | Bearer |
| GET | /api/admin/feedback?rating=unsafe | header `x-admin-key` |
| POST | /api/admin/guides/reindex | header `x-admin-key` |

## O que está implementado
- Indexação por seções, hash de conteúdo (só reembeda o que mudou) e versionamento por guia.
- Busca híbrida (FTS português + vetorial) com fusão RRF, apenas guias publicados na versão atual.
- RAG: classificação de risco por regras, resposta fixa para emergências (sem LLM), contexto delimitado contra prompt injection, saída JSON validada (citações precisam existir), recusa quando não há evidência, aviso reforçado em temas de risco alto.
- Limite diário por usuário, rate limit por IP, `search_logs` sem texto da consulta, exclusão de conversas pelo usuário.

## Limitações conhecidas (a decidir/fazer)
- Autenticação valida só JWT HS256 (segredo legado do Supabase); se o projeto usar chaves assimétricas, adapte `auth.guard.ts`.
- `MIN_SIM` e o limiar de confiança (0,75) são hipóteses: calibre com o conjunto de avaliação.
- Sem testes automatizados, sem streaming, sem cadastro/edição de guias (use SQL ou um painel) e sem app mobile (próxima etapa).
- Regras de risco em `src/risk.ts` são um ponto de partida; revise com quem cuida da segurança do conteúdo.
- Ao publicar nova versão de um guia, incremente `guides.version` e reindexe; há uma breve janela sem trechos até a reindexação terminar.
- Troque os guias de exemplo por conteúdo real e revisado antes de qualquer uso.
