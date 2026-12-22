# `localhost-ui`

Companion UI served on **127.0.0.1**.

- Thin local API in `src/server.ts` (delegating to `@appsec/platform-core`).
- Static frontend in `src/public/` with `#/...` routes.
- No duplication of business rules on the client.

## Startup

```bash
npm run ui
```

Then open `http://127.0.0.1:3000`.

See also: `docs/ARCHITECTURE.md` ("Localhost-only" section) and `docs/UI_GUIDE.md`.
