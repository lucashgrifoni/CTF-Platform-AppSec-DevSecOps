# @appsec/ctf-cli

Interface de linha de comandos do laboratório. Os handlers em `src/commands/` delegam **apenas** em `@appsec/platform-core`.

- Entrada: `src/main.ts` (registo em `src/registerCli.ts`).
- Saída legível vs JSON: flag global `--json`.
- Documentação funcional: [docs/CLI_GUIDE.md](../../docs/CLI_GUIDE.md).

Invocação típica a partir da raiz do monorepo:

```bash
npm run ctf -- <comando> [opções]
```
