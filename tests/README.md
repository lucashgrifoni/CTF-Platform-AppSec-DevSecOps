# Tests (nível repositório)

- Testes **unitários** residem junto aos pacotes (ex.: `*.test.ts` em `platform/`, `scoring/`).
- Este directório é para **integração** ou **smoke** multi-módulo quando necessário.

Adicione ficheiros `*.integration.test.ts` e inclua-os no `vitest.config.ts` se precisar de configuração distinta.
