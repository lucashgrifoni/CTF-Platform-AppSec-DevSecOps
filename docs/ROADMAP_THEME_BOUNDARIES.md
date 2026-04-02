# Roadmap theme boundaries (vs V6 lab-target slices)

**Data:** 2026-03-30  
**Purpose:** impedir que temas de **médio/longo prazo** sejam misturados com fatias **V6** (lab targets incrementais).

## 1. Rules

| Rule | Detail |
|------|--------|
| **V6 slice** | Um par (ou lote explicitamente delimitado) **challenge ↔ lab target** + docs de rastreio + `ci:check`. |
| **Not in V6 slice** | Políticas no manifest, sandbox OS, workshop avançado, CY3-003 sem critérios, refactors largos de UI. |
| **Planning-only in V6** | Actualizar `ROADMAP.md` / continuation / este ficheiro — **sem** implementar o tema grande. |

## 2. Themes

### 2.1 Executable policies referenced in manifests

| Question | Answer |
|----------|--------|
| Why not V6? | Exige modelo de referência no manifest, possivelmente runtime e ADR; não é “pasta lab target”. |
| Before code | ADR ou nota de desenho; contrato de referência estável; exemplos em 1–2 desafios piloto. |
| Vehicle | Ciclo dedicado (ex. “V7 políticas”) ou fatia estreita com ADR prévio. |

### 2.2 Executable tests + documented sandbox / OS isolation

| Question | Answer |
|----------|--------|
| Why not V6? | Sandbox por SO é decisão de **ameaça + engenharia**; lab targets V6 são código de leitura **sem** promessa de isolamento forte. |
| Before code | Threat model local; doc “garantias / não-garantias” alinhada a `SECURITY-MODEL`; critérios de aceitação por SO. |
| Vehicle | Ciclo próprio; não misturar com `mass-assignment-lab-v1`-style slices. |

### 2.3 Advanced workshop mode (checkpoints)

| Question | Answer |
|----------|--------|
| Why not V6? | Orquestração UX + estado; risco de duplicar lógica do core se mal cortado. |
| Before code | Critérios de UX; mapa de dados workshop existente; prova de que reutiliza `workshop*Application`. |
| Vehicle | Ciclo “workshop” separado; possivelmente após mais lab targets ou CY3-003. |

### 2.4 CY3-003 — localhost UX review

| Question | Answer |
|----------|--------|
| Why not V6? | Não é lab target; é critério de produto UI. |
| Before code | Checklist explícito (rotas, a11y, regressões hash). |
| Vehicle | Documento de critérios + fatias UI pequenas; ver `NEXT_CYCLE_DECISION.md`. |

## 3. Cross-reference

- `docs/ROADMAP.md` — checkboxes médio/longo prazo.  
- `docs/NEXT_ENGINEERING_CYCLE_PLAN_V6.md` — out of scope explícito.  
- `docs/NEXT_CONTINUATION_POINT.md` — próximo passo operacional.
