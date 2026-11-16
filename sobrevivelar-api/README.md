# SobreviveLar API — busca híbrida + chatbot RAG (MVP)

Backend NestJS + Supabase PostgreSQL (FTS + pgvector), conforme a Proposta Técnica de IA.

## Como rodar
1. Crie um projeto no Supabase e copie `.env.example` para `.env`. Preencha `DATABASE_URL`, `SUPABASE_URL`, `ADMIN_API_KEY` e `GEMINI_API_KEY`. Para um projeto com assinatura legada HS256, preencha também `SUPABASE_JWT_SECRET`.
2. `npm install`
3. `npm run migrate` (cria tabelas, índices e a função `hybrid_search`) e, para testar, `npm run seed` (2 guias de exemplo).
4. `npm run dev`
5. Indexe os guias: `curl -X POST localhost:3000/api/admin/guides/reindex -H "x-admin-key: SUA_CHAVE"`

## Minha casa e voz

- A migração `sql/004_home.sql` cria as tabelas de compras, estoque, agenda, gastos e assinaturas. As rotas de Minha casa exigem sessão autenticada, e a API filtra os registros pelo dono.
- Para experimentar as ferramentas com a conta de teste, use `PREMIUM_PREVIEW=true` somente na API local. Os lembretes são locais, no celular em que foram autorizados.
- A assinatura usa apenas o ambiente de teste da Stripe. Preencha as variáveis `STRIPE_TEST_*`, configure dois preços recorrentes (mensal e anual) e ative o portal do cliente no mesmo ambiente. Use um endereço HTTPS controlado pelo projeto para o retorno. Configure o webhook `POST /api/billing/stripe/webhook` para os eventos `customer.subscription.created`, `customer.subscription.updated` e `customer.subscription.deleted`. Para testar o bloqueio do plano e a liberação pelo webhook, desative `PREMIUM_PREVIEW`.
- `PROFESSIONAL_SERVICES_URL` é o endereço HTTPS da plataforma indicada para contratação. O app abre o link sem enviar os dados da conta.
- `POST /api/search/transcribe` exige sessão e recebe um arquivo `audio` em formulário multipart, com até 1 MB. O app web usa essa rota para transcrever no Gemini.
- O app móvel envia o arquivo da busca pela rota `POST /api/search/transcribe/recording` em JSON com `audio` em base64 e `mimeType`. A pesquisa abre automaticamente após a transcrição e o campo continua editável.
- Para testar o catálogo ampliado, execute `sql/005_test_guides.sql` depois dos dois guias iniciais e reindexe. O arquivo adiciona 48 guias de exemplo por título e pode ser reaplicado sem duplicá-los.
- Para chegar a 100 guias de demonstração, execute também `sql/006_more_test_guides.sql` e reindexe. Esse segundo arquivo acrescenta 50 títulos, incluindo o guia de prevenção de insetos.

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
- `MIN_SIM` e o limiar de confiança (0,75) são hipóteses: calibre com o conjunto de avaliação.
- Sem testes automatizados, sem streaming, sem cadastro/edição de guias (use SQL ou um painel) e sem app mobile (próxima etapa).
- Regras de risco em `src/risk.ts` são um ponto de partida; revise com quem cuida da segurança do conteúdo.
- Ao publicar nova versão de um guia, incremente `guides.version` e reindexe; há uma breve janela sem trechos até a reindexação terminar.
- Troque os guias de exemplo por conteúdo real e revisado antes de qualquer uso.
