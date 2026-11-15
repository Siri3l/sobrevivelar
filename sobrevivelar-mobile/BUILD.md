# Guia de build (EAS)

## Antes de gerar
1. **Publique a API com HTTPS.** Builds `preview` e `production` não aceitam `http://` no Android. A `sobrevivelar-api` tem `Dockerfile` (serve em Render, Railway, Fly.io, Cloud Run etc.; defina as variáveis do `.env.example` no serviço e rode `npm run migrate` no banco).
2. **Edite `eas.json`:** troque `SUA-API.exemplo.com`, `SEU-PROJETO` e `COLE_A_ANON_KEY`. A anon key do Supabase é pública por projeto; nunca coloque aqui a service role, o JWT secret ou chaves de IA.
3. Crie conta em expo.dev e, na pasta do app: `npx eas-cli@latest login` e `npx eas-cli@latest init` (grava o `projectId` no `app.json`).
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
