# Checklist operacional cross-platform (contribuidores)

Objetivo: reduzir atrito de contribuição em Windows, Linux e macOS com um fluxo mínimo único e verificável.

## Pré-requisitos

- Node.js LTS instalado.
- npm disponível no `PATH`.
- Git configurado localmente.
- Execução sempre a partir da raiz do repositório.

## Fluxo mínimo recomendado (todos os sistemas)

1. Instalar dependências:
   - `npm install`
2. Validar baseline de qualidade:
   - `npm run ci:check`
3. Executar comandos focados durante desenvolvimento:
   - `npm run typecheck`
   - `npm run test`
   - `npm run quality:check`
4. Antes de abrir PR:
   - `npm run ci:check`
   - atualizar docs impactadas e `CHANGELOG.md` quando aplicável.

## Notas por sistema operacional

### Windows (PowerShell)

- Evite combinar comandos com `&&` no terminal padrão quando isso causar erro de parsing.
- Prefira executar comandos separadamente, ou use o atalho único:
  - `npm run ci:check`

### Linux/macOS (bash/zsh)

- Comandos encadeados com `&&` funcionam normalmente.
- Ainda assim, prefira `npm run ci:check` como verificação final canônica.

## Critérios de pronto para contribuição

- `ci:check` verde localmente.
- Nenhuma violação de boundary/arquitetura no `quality-check`.
- Mudança pequena, focada e com documentação alinhada ao comportamento real.
