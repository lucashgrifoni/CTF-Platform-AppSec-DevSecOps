# `localhost-ui`

UI complementar servida em **127.0.0.1**.

- API local fina em `src/server.ts` (delegando para `@appsec/platform-core`).
- Frontend estático em `src/public/` com rotas `#/...`.
- Sem duplicação de regras de negócio no cliente.

## Startup

```bash
npm run ui
```

Depois abra `http://127.0.0.1:3000`.

Ver também: `docs/ARCHITECTURE.md` (seção local-first).
