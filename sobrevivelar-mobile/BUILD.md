# Guia de build (EAS)

## Antes de gerar
1. **Publique a API com HTTPS.** No Render, crie um Blueprint a partir de `render.yaml` na raiz do repositório. Informe as variáveis pedidas e abra `/api/guides` na URL final para conferir o catálogo. Para um banco novo, siga a ordem dos arquivos SQL e o passo de indexação no README da API.
2. Entre no Expo com `npx eas-cli@latest login` e vincule o projeto com `npx eas-cli@latest init` na pasta do app. O Expo grava o `projectId` no `app.json`.
3. No painel do projeto no Expo, configure `EXPO_PUBLIC_API_URL` com a URL HTTPS da API, `EXPO_PUBLIC_SUPABASE_URL` com a URL do Supabase e `EXPO_PUBLIC_SUPABASE_ANON_KEY` com a chave anon pública. Use o ambiente `preview` para o APK de testes e `production` para os builds das lojas. Mantenha as credenciais privadas no servidor.
4. Se quiser outro identificador, altere `br.ufc.sobrevivelar` em `app.json` (ios.bundleIdentifier e android.package) antes do primeiro build; depois fica difícil mudar.

## Gerar
- **APK para testes (Android):** `npm run build:preview`. O EAS devolve um link para baixar e instalar.
- **Android para a Play Store (.aab):** `npm run build:android`. Exige conta Google Play Console.
- **iOS:** `npm run build:ios`. Exige conta Apple Developer (paga); o EAS cuida de certificados.
- **Teste local no celular sem build:** `npx expo start` com Expo Go (exige API acessível na rede).

## Checklist de lojas (a equipe precisa providenciar)
- Ícone, splash e capturas de tela próprios (hoje são os do template, em `assets/`).
- Política de privacidade com URL pública: o app envia perguntas a um provedor de IA e guarda histórico (LGPD).
- Descrição do app e aviso de que o assistente pode errar e não substitui profissional.
- Responder ao questionário de dados das lojas (e-mail, histórico de conversas, feedback).
