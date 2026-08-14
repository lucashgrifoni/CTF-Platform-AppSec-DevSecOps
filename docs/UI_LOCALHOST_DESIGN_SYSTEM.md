# Localhost UI design system — superseded

This document described a single-surface, light-only token set hand-authored in the `:root` block of
`ui/localhost-ui/src/public/styles.css`, and explicitly did not cover `gitpage/`.

**It has been replaced by [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)**, which covers both surfaces from one
generated source of truth.

What changed, and why the old page would now mislead you:

- **Tokens are generated, not hand-written.** The source is
  `design-system/tokens/source.json`; `ui/localhost-ui/src/public/tokens.css` is build output and must
  not be edited. The old `:root` block no longer exists.
- **Token names changed.** `--color-bg` → `--color-surface-canvas`, `--color-text-muted` →
  `--color-content-secondary`, `--palette-accent` → `--color-accent-solid`, and so on. The old names
  are gone rather than aliased, because two of them (`--color-surface-raised`) collided with new
  tokens that mean something different.
- **There are now two themes.** The old set was light-only.
- **Colour is verified, not asserted.** 218 contrast pairs are computed in CI, plus a rendered-DOM
  audit in `e2e/design-system-a11y.spec.ts`.
- **`gitpage` is in scope now.** It previously ran an unrelated navy/teal palette.

The file is kept as a redirect because `docs/UI_GUIDE.md` and `CHANGELOG.md` reference it by name.
