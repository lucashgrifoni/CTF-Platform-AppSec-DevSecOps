# CTF Platform Design System

**Version 1.0.0** · Accessibility floor **WCAG 2.2 Level AA** · Palette source `Paleta_Cores_CTF_Plataform.png`

One design system, two surfaces: the local operations UI (`ui/localhost-ui`, vanilla HTML/CSS/JS)
and the public landing page (`gitpage`, React + Tailwind + Three.js). Both consume the same
generated tokens, so they cannot drift apart.

---

## 1. The palette

Six anchors, measured in OKLCH:

| Token | Hex | L | C | H | Role |
|---|---|---|---|---|---|
| `ink` | `#001C24` | 20.9% | 0.038 | **219.5** | Neutral / structure |
| `rose` | `#D17A7A` | 67.4% | 0.109 | 20.3 | Muted, low severity |
| `crimson` | `#ED0106` | 59.4% | 0.243 | 28.9 | Danger, critical |
| `rust` | `#7A3427` | 41.8% | 0.101 | 32.2 | Earth, supporting |
| `flame` | `#FD5602` | 67.4% | 0.215 | 39.1 | Warning, high severity |
| `amber` | `#FE9402` | 76.2% | 0.175 | 62.3 | Primary accent |

The structure matters: **one cool anchor and a warm fan.** `ink` is the only cool hue (H 219.5) and
becomes the ground everything sits on. The other five run a tight warm arc from rose (20°) to amber
(62°), ordered by heat.

That arc is already a severity ladder, so this system uses it as one rather than inventing a
parallel status palette. See §5.

### The derived seventh hue

The palette contains no green, and a security product cannot signal pass/fail without one. `jade`
(`#0F8A6B`, H 165) is an **intentional extension**, marked `derived: true` in the source and labelled
as such in the style guide. It is documented rather than smuggled in.

---

## 2. Architecture

```
design-system/tokens/source.json          ← the ONLY hand-authored colour file
            │
            ├── scripts/build-tokens.mjs  → 12-step OKLCH ramps + semantic layer
            │        └── tokens/generated/*.tokens.json   (W3C DTCG 2025.10)
            │        └── tokens/generated/resolved.json   (flat, machine-readable)
            │
            ├── scripts/build-css.mjs     → ui/localhost-ui/src/public/tokens.css
            │                              gitpage/src/generated/tokens.css
            │                              gitpage/src/generated/tailwind-tokens.js
            │
            └── scripts/build-styleguide.mjs → ui/localhost-ui/src/public/styleguide.html
```

Everything under `tokens/generated/` and every file named above as an output is **generated**.
Editing one by hand is a bug — the next build overwrites it.

Token files follow the [W3C Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/drafts/format/),
the first stable version of the DTCG spec, so they can be consumed by Style Dictionary, Tokens
Studio, Figma, Penpot and Terrazzo without translation.

### Commands

```bash
npm run design:build     # regenerate tokens, CSS, Tailwind scale
npm run design:verify    # contrast + structural checks
npm run design:report    # write design-system/reports/contrast-report.md
npm run design:check     # design:verify + fail if a generated file was hand-edited
```

`design:check` runs in `ci:check`. It compares generated content against what is on disk rather
than diffing with git after a build — a build has already overwritten the evidence by then, and
`git diff` is blind to untracked files, so the git approach silently passes.

---

## 3. The three token layers

Components name **only** layer 3. Reaching past it is what breaks theming.

**Layer 1 — raw ramps.** `--ctf-amber-9`, `--ctf-ink-3`. Twelve steps per hue, per theme.
**Layer 2 — semantic tokens.** `--color-accent-solid`, `--color-surface-canvas`. 148 per theme.
**Layer 3 — component CSS.** Consumes layer 2 exclusively.

### Ramp step semantics

Following the [Radix 12-step convention](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale),
the most widely adopted answer to "which step do I reach for":

| Steps | Use |
|---|---|
| 1–2 | App background, subtle background |
| 3–5 | Component background: rest / hover / active |
| 6–8 | Borders: subtle / interactive / hover |
| 9–10 | Solid fill (the pure anchor) and its hover |
| 11–12 | Text: AA body (4.5:1) and AAA (7:1) |

**Step 9 is always the exact palette anchor.** `--ctf-amber-9` is `#FE9402`, byte for byte.

**Steps 11 and 12 are solved, not chosen.** The build searches OKLCH lightness for the least extreme
colour that satisfies both WCAG (4.5:1 / 7:1) and APCA (Lc 60 / Lc 90) against step 3 of its own
ramp. Two consequences worth understanding:

- *Against step 3, not step 2.* Radix guarantees against step 2, but this system puts tinted text on
  step-3 surfaces (alert bodies, chips, wells). Solving against step 2 left `accent.text` on
  `accent.surface` at 4.22:1 — a real AA failure that only surfaced because the verifier checks the
  pair that actually ships.
- *APCA as well as WCAG.* Solving for the minimum passing WCAG ratio on a dark background yields text
  that is technically compliant and perceptually dim, because WCAG 2.x systematically over-rates
  light-on-dark pairs. The APCA floor is what keeps dark-theme text bright.

Ramps are generated in **OKLCH** because its lightness channel is perceptually uniform: a fixed
lightness target produces the same perceived step across every hue. In HSL, a 50%-lightness yellow
reads far lighter than a 50%-lightness blue, and the ramps would be visibly uneven.

---

## 4. Semantic tokens that need explaining

Most are self-describing (`surface.canvas`, `content.primary`, `border.default`). These are not.

### `solid` vs `indicator` vs `solidText`

Three tokens per role, because one colour cannot serve three jobs under WCAG.

| Token | Contract | Use for |
|---|---|---|
| `{role}.solid` | The pure anchor. Never escalated. | Fills that carry a text label or a border |
| `{role}.indicator` | ≥3:1 against the canvas | Colour-only conveyance: status dots, chart series, severity bars |
| `{role}.solidText` | Its best label reaches ≥4.5:1 | Fills whose label must be readable |

Why this split exists: amber `#FE9402` scores **2.09:1** against the light canvas. As a status dot —
where colour *is* the information — that violates SC 1.4.11 and must escalate (to `#a25c00`). As a
button fill it is fine, because the label and border carry identification, not the fill. Collapsing
these into one token would have silently replaced the brand amber with a brown across the product.

The escalation is automatic and minimal. Where it fires:

| Theme | Token | Pure → escalated | Reason |
|---|---|---|---|
| light | `accent.indicator` | `#FE9402` → `#a25c00` | amber too light for colour-only |
| light | `muted.indicator` | `#D17A7A` → `#c26c6d` | 2.92:1, just under the floor |
| light | `danger.solidText` | `#ED0106` → `#d60004` | pure red cannot carry a 4.5:1 label |
| dark | `earth.indicator` | `#7A3427` → `#e3a79b` | rust invisible on the ink canvas |

`{role}.onSolid` is **measured**, not assumed: the build picks whichever of near-white or ink scores
higher against that role's `solidText`. This is why amber correctly receives ink text (7.93:1) while
crimson receives near-white.

### `surface.inverse` / `content.onInverse`

Deliberately dark surfaces that stay dark in **both** themes — the topbar, project cards, code wells.
They are a brand device, not an elevation level, so they reference the dark ramp explicitly rather
than following the theme. Without this, a topbar painted with the ink colour would invert to
near-white in dark mode.

### `content.tertiary` — large text only

**≥24px, or ≥18.66px bold** (WCAG 1.4.3 large-text floor of 3:1). Small metadata must use
`content.secondary`.

Held at step 10 rather than escalated to the body floor because escalating collapsed it onto
`content.secondary` and produced two tokens with identical values. Within an AA floor the neutral
ramp yields **two** compliant body-text colours, not three; the third level of hierarchy is carried
by size and weight.

---

## 5. Severity

The palette's warm fan is ordered by heat, so severity maps onto it directly:

| Level | Hue | Indicator (light) |
|---|---|---|
| critical | crimson | `#ED0106` |
| high | flame | `#FD5602` |
| medium | amber | `#a25c00` (escalated) |
| low | rose | `#c26c6d` (escalated) |
| info | ink | `#7b9097` |
| resolved | jade | `#0F8A6B` |

**Severity is never conveyed by colour alone.** SC 1.4.1 applies, and colour-blind users are a
material share of a security-tooling audience. Every severity chip must carry a text label or a
non-colour cue. The style guide renders them all with labels; that is the reference, not decoration.

---

## 6. Focus

The focus indicator is **one indivisible token**, `--focus-ring-shadow`, with three layers:

```
[control][ 2px gap: surface colour ][ 2px brand amber ][ 1px contrast edge ][surface]
```

The gap is load-bearing. Because it is painted in the surface colour, the amber band's adjacent
colours are the surface on *both* sides — never the control it wraps. That is what lets an amber ring
sit on an amber button and still satisfy SC 2.4.11, instead of collapsing to 1:1.

It ships as a single custom property so a component gets all three layers or none, and cannot
accidentally drop the gap. `design-system/scripts/verify-generated-css.mjs` asserts all three layers
survive; if someone simplifies it to a single ring, the build fails rather than the accessibility
claim quietly becoming false.

**Forced colours.** `box-shadow` is dropped entirely in Windows High Contrast mode, which would leave
keyboard users with no focus indicator at all. The generated CSS restores an `outline: 3px solid
Highlight` under `@media (forced-colors: active)`.

---

## 7. Theming

Three states, not two: **system** (no attribute, follows the OS), **light**, **dark**.

```html
<html data-theme="dark">   <!-- explicit -->
<html>                     <!-- system -->
```

The dark block is emitted twice on purpose:

```css
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) { … }   /* OS preference */
}
:root[data-theme='dark'] { … }            /* explicit choice */
```

The `:not([data-theme='light'])` guard is what stops a dark OS preference from overriding a user who
explicitly chose light.

Theme is applied by an **inline, synchronous script in `<head>`** before first paint. Reading the
stored preference from an external script would let the light theme paint first, producing a white
flash for dark-theme users on every navigation.

`gitpage` pins `data-theme="dark"`: it is a dark-first brand surface, not a themeable app.
Note that `color-scheme: dark` alone does **not** select the dark token block — it only affects native
form controls and scrollbars. The attribute is required.

### Density

`data-density="compact" | "comfortable" | "spacious"` multiplies control heights and vertical padding
via `--density`. Comfortable is the default; compact exists for long challenge and leaderboard tables.

---

## 8. Accessibility floor

| Requirement | Threshold | SC |
|---|---|---|
| Body text | 4.5:1 | 1.4.3 |
| Large text (≥24px, or ≥18.66px bold) | 3:1 | 1.4.3 |
| Non-text (borders, focus, meaningful graphics) | 3:1 | 1.4.11 |
| Focus appearance | 3:1 + perimeter | 2.4.11 |
| Target size | 24×24 minimum, 44×44 for primary | 2.5.8 / 2.5.5 |
| Disabled text | exempt | 1.4.3 inactive-component exception |

**218 enforced pairs, 0 failing**, across both themes. Full evidence:
[`design-system/reports/contrast-report.md`](../design-system/reports/contrast-report.md) — regenerate
with `npm run design:report`. Every row is computed from the token values, never hand-recorded.

Three pairs are measured but **not enforced**, each with a stated reason:

- `border.subtle` on the canvas — a decorative separator between same-level surfaces, not a control
  boundary. 1.4.11 applies to boundaries needed to *identify* a control.
- `{severity}.border` on its own surface — a chip is not a control; its meaning comes from the label
  (held to 4.5:1) plus the 1.4.1 non-colour cue. Enforcing 3:1 between a step-3 fill and a step-7
  border of the same hue would force every chip to shout.
- `{role}.solid` on the canvas — the brand fill, always paired with a label or border (see §4).

### Two layers of verification, because they catch different things

`npm run design:verify` proves the **token pairs** are compliant. It cannot see CSS specificity.

The Playwright suite `e2e/design-system-a11y.spec.ts` walks the **rendered DOM** in both themes across
every route and the style guide. This is not redundant: it caught a bug token-level checking could
not. The generic `.card h3` rule (specificity 0,1,1) outranked `.project-card__title` (0,1,0), so
project card titles rendered in `content-primary` on an always-dark card. Once the inverse surface was
pinned to the palette, that landed at exactly **1.00:1** — invisible text that every token-level check
happily passed.

The DOM audit has two non-obvious requirements, both learned the hard way:

- **Parse `color(srgb …)`, not just `rgb()`.** `color-mix()` computes to `color(srgb …)` with 0–1
  floats; an rgb-only parser treats those elements as unstyled and reports false failures.
- **Disable transitions before measuring.** `getComputedStyle` returns the *animated* value while a
  120ms colour transition is in flight, so auditing straight after a theme flip samples
  half-interpolated colours. A ghost button read 1.95:1 mid-transition against a settled 5.9:1.

---

## 9. Governance

### Versioning

Semantic versioning on `meta.version` in `source.json`.

| Change | Bump |
|---|---|
| New token added | **minor** |
| Ramp value shifts within its step's role | **minor** |
| Token renamed or removed | **major** |
| A token's semantic contract changes | **major** |
| Anchor hue changed | **major** |
| Generator fix with no output change | **patch** |

### Deprecation

Renames ship **both names** for one minor version, with the old marked
`@deprecated since vX.Y.Z — removed in v(X+1).0.0`. Removal only on a major.

Currently deprecated:

- `deep`, `mist`, `accent`, `steel`, `slate` (Tailwind legacy aliases) — retained so gitpage's ~105
  existing usages keep compiling. **Removed in v2.0.0.** New code uses semantic names.

### Contribution checklist

1. Change `design-system/tokens/source.json` — never a generated file.
2. `npm run design:build`
3. `npm run design:verify` — must be 0 failing.
4. `npm run design:report` — commit the regenerated evidence.
5. Run `e2e/design-system-a11y.spec.ts`.
6. If a ramp value moved, check `gitpage/.../hero-control-plane/palette.ts` — its contract test
   will tell you.
7. Classify the change against the table above and bump `meta.version`.

### Rules for component CSS

- Never write a hex value. If a colour is missing, add it to `source.json`.
- Never use a raw ramp step where a semantic token exists.
- Never remove a focus indicator without replacing it.
- Never convey state by colour alone.

---

## 10. Security-sensitive components

The platform handles CTF flags and local paths. Components that touch them carry data-handling
contracts, not just visual ones.

| Component | Contract |
|---|---|
| Flag input (`input` in the submission view) | Never logged, never persisted to `localStorage`, never echoed into a URL or query string. Uses `content.placeholder` at the full 4.5:1 text floor — placeholders get no WCAG exemption — and must have a real `<label>`, never a placeholder-as-label. |
| Submission result (`pre.mono.error`) | Renders validator output on an inverse surface. Must escape content; never inject scanner output as HTML. |
| Code / evidence wells (`pre.code-block`) | May contain paths and scanner output. Must not be copied to the clipboard implicitly. |
| Theme + density preference | The only state written to `localStorage` (`ctf-theme`, `ctf-density`). Non-sensitive by design; no user or session data is stored client-side. |

Anything new that displays a token, credential, or file path must state its handling contract here
before it ships.

---

## 11. Where things live

| Path | What |
|---|---|
| `design-system/tokens/source.json` | The only hand-authored colour file |
| `design-system/lib/color.mjs` | OKLCH / WCAG / APCA maths, dependency-free |
| `design-system/scripts/` | Generators and verifiers |
| `design-system/reports/contrast-report.md` | Generated contrast evidence |
| `ui/localhost-ui/src/public/tokens.css` | Generated — do not edit |
| `ui/localhost-ui/src/public/styles.css` | Component layer (hand-authored) |
| `ui/localhost-ui/src/public/styleguide.html` | Generated living style guide |
| `gitpage/src/generated/` | Generated tokens + Tailwind scale |
| `e2e/design-system-a11y.spec.ts` | Rendered-DOM accessibility guard |

**The style guide is the reference.** Run `npm run ui` and open
<http://127.0.0.1:3000/styleguide.html>. It links the product's real stylesheets, so every swatch and
component on it is the shipping artefact rather than a picture of one.

---

## References

- [W3C Design Tokens Format Module 2025.10](https://www.designtokens.org/tr/drafts/format/)
- [Radix Colors — understanding the 12-step scale](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale)
- [OKLab / OKLCH — Björn Ottosson](https://bottosson.github.io/posts/oklab/)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [APCA-W3](https://github.com/Myndex/apca-w3)
