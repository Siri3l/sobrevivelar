# SobreviveLar Mobile (React Native + Expo + TypeScript)

App Android/iOS da proposta técnica: busca de guias, assistente com fontes, histórico de conversas e leitura de guias. Consome a `sobrevivelar-api`.

## Como rodar
1. `npm install`
2. Copie `.env.example` para `.env` e preencha `EXPO_PUBLIC_API_URL` (no celular físico use o IP da máquina, não `localhost`), `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` (o mesmo projeto Supabase da API).
3. Suba a API (`npm run dev` na `sobrevivelar-api`) e, aqui, `npx expo start`. Abra no Expo Go ou em um emulador.
4. Crie uma conta na tela inicial. Se o Supabase exigir confirmação por e-mail, confirme antes de entrar.

## Telas
- **Buscar**: busca híbrida, aviso quando os resultados têm baixa confiança, atalhos de exemplo.
- **Assistente**: conversa com fontes clicáveis, selo de risco, recomendação de profissional e botão de nova conversa e avaliação de cada resposta (útil, não útil, insegura).
- **Conversas**: histórico, reabrir, excluir (lixeira ou toque longo) e sair da conta.
- **Guia**: leitura do guia com alerta em temas de risco alto.

## Limitações e próximos passos
- Não foi testado em aparelho real; teste o teclado no chat em iOS e Android (`keyboardVerticalOffset` em `chat.tsx`).
- Sem filtros por categoria e sem tema escuro.
- A API valida JWT HS256 do Supabase; se seu projeto usa chaves assimétricas, ajuste `auth.guard.ts` na API.
- Para gerar os instaladores, veja `BUILD.md` (a API precisa estar publicada com HTTPS).
- Ícone e splash são os padrões do template; substitua em `assets/`.
