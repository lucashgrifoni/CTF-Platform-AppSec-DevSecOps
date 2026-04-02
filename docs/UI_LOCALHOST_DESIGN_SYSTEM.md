# Design system leve — UI localhost (`ui/localhost-ui`)

Este documento descreve os **tokens e padrões visuais** da UI operacional local (HTML/CSS/JS vanilla). Não se aplica ao site `gitpage/`.

## Fonte de verdade no código

- Tokens e componentes: `ui/localhost-ui/src/public/styles.css` (`:root` + classes utilitárias).

## Paleta de referência

Base: ficheiro `Paleta_Cores_CTF_Plataform.png` (cores declaradas no projecto).

| Token CSS | Hex | Uso |
|-----------|-----|-----|
| `--palette-ink` | `#001C24` | Fundos profundos, navegação, texto sobre claro derivado do tema |
| `--palette-accent` | `#FE9402` | CTA primário, foco, destaques controlados |
| `--palette-accent-hot` | `#FD5602` | Hover de CTA, avisos fortes |
| `--palette-danger` | `#ED0106` | Erro, falha crítica, severidade máxima |
| `--palette-earth` | `#7A3427` | Chips de contexto, severidade média, superfícies de apoio |
| `--palette-rose` | `#D17A7A` | Badges neutros-quentes, categorias |

### Semântica funcional

- **Accent**: poucos elementos por vista; máximo de hierarquia sem saturar.
- **Danger**: estados de erro de validação, checks FAILED, badges `critical`.
- **Success** (`--color-success`): derivado para WCAG em feedback “OK” (verde técnico contido); documentado porque a paleta principal não inclui verde puro.
- **Warning**: alinhado ao laranja forte (`--palette-accent-hot`) com fundos suaves.

## Superfícies e texto

- `--color-bg`, `--color-bg-subtle`: fundo da aplicação (cinza-azulado claro, legível com tinta escura).
- `--color-surface`, `--color-surface-raised`, `--color-surface-dark`: cartões, project cards, blocos `pre`.
- `--color-text`, `--color-text-muted`, `--color-text-inverse`: hierarquia de leitura.

## Espaçamento

Escala `--space-1` … `--space-8` (múltiplos de 4px). Preferir estes valores em `padding`/`gap` novos.

## Raio e sombra

- `--radius-sm` / `--radius-md` / `--radius-lg`
- `--shadow-sm` / `--shadow-md` / `--shadow-lg`

## Tipografia

- Sans: `Inter` (fallback `system-ui`…).
- Mono: stack `ui-monospace`… para IDs e JSON.

## Botões

Classes / elementos:

- `button.primary` — gradiente accent, texto escuro no estado normal; hover com mais contraste.
- `button.secondary` — superfície clara, borda forte.
- `button.ghost` — mínimo ruído.
- `button.danger` — acção destrutiva (quando existir no produto).
- `a.btn-link` — CTA inline em cartões (evita `<button>` dentro de estruturas de lista complexas).

Estados: `:hover`, `:focus-visible`, `:disabled` (opacidade reduzida).

## Cartões

- `.card` — padrão claro.
- `.card--muted`, `.card--emphasis`, `.card--flush` — variantes.
- `.project-card` — tema escuro alinhado ao ink/accent (substitui o antigo menta).

## Alertas

- `.alert`, `.alert--info`, `.alert--success`, `.alert--warning`, `.alert--danger`
- Título: `.alert__title`

## Badges

- `.badge`, `.badge--accent`, `.badge--earth`, `.badge--danger`, `.badge--rose`, `.badge--ok`, `.badge--warn`

## Formulários

- `.field-label`, `.field-hint`, `.field-error`
- `fieldset.filters-fieldset` + `legend.sr-only` para agrupar filtros sem ruído visual.

## Tabelas

- Wrapper `.data-table-wrap` + `.data-table` — scroll horizontal em viewports estreitas.

## Leaderboard

- `.leaderboard`, `.leaderboard__row`, `.leaderboard__row--top` (top 3).

## Focus

Anel: `outline` 2px `var(--color-focus-ring)` (accent), `outline-offset` 2px — aplicado a links, botões e controlos.

## Exemplos de combinação

1. **Topo + tabs**: ink no gradiente da topbar; linha inferior com transparência em accent.
2. **Cartão de projeto**: fundo dark +.glyph em accent + bordo sutil accent.
3. **Severidade critical**: badge `--danger`; high/warn com `--warn` / earth.
4. **Sucesso de health check**: ícone textual com cor `--color-success`, não banner laranja.

## Compatibilidade

Uso moderado de `color-mix()` para variantes suaves (navegadores modernos). Em ambientes muito antigos, alguns estados podem degradar para cores sólidas aproximadas.
