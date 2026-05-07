# Lightweight design system — localhost UI (`ui/localhost-ui`)

This document describes the **tokens and visual patterns** of the local operations UI (vanilla HTML/CSS/JS). It does not apply to the `gitpage/` site.

## Source of truth in code

- Tokens and components: `ui/localhost-ui/src/public/styles.css` (`:root` + utility classes).

## Reference palette

Base: file `Paleta_Cores_CTF_Plataform.png` (colors declared in the project).

| CSS token | Hex | Usage |
|-----------|-----|-----|
| `--palette-ink` | `#001C24` | Deep backgrounds, navigation, theme-derived text on light surfaces |
| `--palette-accent` | `#FE9402` | Primary CTA, focus, controlled highlights |
| `--palette-accent-hot` | `#FD5602` | CTA hover, strong warnings |
| `--palette-danger` | `#ED0106` | Error, critical failure, maximum severity |
| `--palette-earth` | `#7A3427` | Context chips, medium severity, supporting surfaces |
| `--palette-rose` | `#D17A7A` | Neutral-warm badges, categories |

### Functional semantics

- **Accent**: few elements per view; maximum hierarchy without saturating.
- **Danger**: validation error states, FAILED checks, `critical` badges.
- **Success** (`--color-success`): derived for WCAG-friendly "OK" feedback (a contained technical green); documented because the main palette has no pure green.
- **Warning**: aligned to the strong orange (`--palette-accent-hot`) with soft backgrounds.

## Surfaces and text

- `--color-bg`, `--color-bg-subtle`: application background (light blue-gray, legible with dark ink).
- `--color-surface`, `--color-surface-raised`, `--color-surface-dark`: cards, project cards, `pre` blocks.
- `--color-text`, `--color-text-muted`, `--color-text-inverse`: reading hierarchy.

## Spacing

Scale `--space-1` … `--space-8` (multiples of 4px). Prefer these values for new `padding`/`gap`.

## Radius and shadow

- `--radius-sm` / `--radius-md` / `--radius-lg`
- `--shadow-sm` / `--shadow-md` / `--shadow-lg`

## Typography

- Sans: `Inter` (fallback `system-ui`…).
- Mono: `ui-monospace`… stack for IDs and JSON.

## Buttons

Classes / elements:

- `button.primary` — accent gradient, dark text in the normal state; hover with stronger contrast.
- `button.secondary` — light surface, strong border.
- `button.ghost` — minimum visual noise.
- `button.danger` — destructive action (when present in the product).
- `a.btn-link` — inline CTA in cards (avoids `<button>` inside complex list structures).

States: `:hover`, `:focus-visible`, `:disabled` (reduced opacity).

## Cards

- `.card` — default light.
- `.card--muted`, `.card--emphasis`, `.card--flush` — variants.
- `.project-card` — dark theme aligned with ink/accent (replaces the previous mint).

## Alerts

- `.alert`, `.alert--info`, `.alert--success`, `.alert--warning`, `.alert--danger`
- Title: `.alert__title`

## Badges

- `.badge`, `.badge--accent`, `.badge--earth`, `.badge--danger`, `.badge--rose`, `.badge--ok`, `.badge--warn`

## Forms

- `.field-label`, `.field-hint`, `.field-error`
- `fieldset.filters-fieldset` + `legend.sr-only` to group filters without visual noise.

## Tables

- Wrapper `.data-table-wrap` + `.data-table` — horizontal scroll on narrow viewports.

## Leaderboard

- `.leaderboard`, `.leaderboard__row`, `.leaderboard__row--top` (top 3).

## Focus

Ring: `outline` 2px `var(--color-focus-ring)` (accent), `outline-offset` 2px — applied to links, buttons, and controls.

## Combination examples

1. **Top + tabs**: ink in the topbar gradient; bottom line with transparent accent.
2. **Project card**: dark background + accent glyph + subtle accent border.
3. **Critical severity**: `--danger` badge; high/warn with `--warn` / earth.
4. **Health check success**: textual icon with `--color-success`, not an orange banner.

## Compatibility

Moderate use of `color-mix()` for soft variants (modern browsers). On very old environments, some states may degrade to approximate solid colors.
