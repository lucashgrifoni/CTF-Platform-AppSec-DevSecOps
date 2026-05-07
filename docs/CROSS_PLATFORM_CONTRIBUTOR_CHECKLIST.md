# Cross-platform contributor operational checklist

Goal: reduce contribution friction on Windows, Linux, and macOS with a single, minimum, verifiable flow.

## Prerequisites

- Node.js LTS installed.
- npm available on the `PATH`.
- Git configured locally.
- Always run from the repository root.

## Recommended minimum flow (all systems)

1. Install dependencies:
   - `npm install`
2. Validate the quality baseline:
   - `npm run ci:check`
3. Run focused commands during development:
   - `npm run typecheck`
   - `npm run test`
   - `npm run quality:check`
4. Before opening a PR:
   - `npm run ci:check`
   - update affected docs and `CHANGELOG.md` when applicable.

## Per-OS notes

### Windows (PowerShell)

- Avoid combining commands with `&&` in the default terminal when that causes a parsing error.
- Prefer running commands separately, or use the single shortcut:
  - `npm run ci:check`

### Linux/macOS (bash/zsh)

- Chained commands with `&&` work normally.
- Even so, prefer `npm run ci:check` as the canonical final check.

## Ready-to-contribute criteria

- `ci:check` green locally.
- No boundary/architecture violations in `quality-check`.
- Small, focused change with documentation aligned to actual behavior.
