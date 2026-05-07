# @appsec/ctf-cli

Command-line interface for the lab. Handlers under `src/commands/` delegate **only** to `@appsec/platform-core`.

- Entry point: `src/main.ts` (registration in `src/registerCli.ts`).
- Readable vs JSON output: global flag `--json`.
- Functional documentation: [docs/CLI_GUIDE.md](../../docs/CLI_GUIDE.md).

Typical invocation from the monorepo root:

```bash
npm run ctf -- <command> [options]
```
