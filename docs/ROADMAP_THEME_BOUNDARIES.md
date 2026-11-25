# Roadmap theme boundaries (vs V6 lab-target slices)

**Date:** 2026-03-30  
**Purpose:** prevent **medium/long-term** themes from being mixed with **V6** slices (incremental lab targets).

## 1. Rules

| Rule | Detail |
|------|--------|
| **V6 slice** | One pair (or explicitly bounded batch) of **challenge ↔ lab target** + tracking docs + `ci:check`. |
| **Not in V6 slice** | Policies in the manifest, OS sandbox, advanced workshop, CY3-003 without criteria, large UI refactors. |
| **Planning-only in V6** | Update `ROADMAP.md` / continuation / this file — **without** implementing the large theme. |

## 2. Themes

### 2.1 Executable policies referenced in manifests

| Question | Answer |
|----------|--------|
| Why not V6? | Requires a reference model in the manifest, possibly a runtime and an ADR; it is not a "lab target folder". |
| Before code | ADR or design note; stable reference contract; examples in 1–2 pilot challenges. |
| Vehicle | Dedicated cycle (e.g., "V7 policies") or narrow slice with a prior ADR. |

### 2.2 Executable tests + documented sandbox / OS isolation

| Question | Answer |
|----------|--------|
| Why not V6? | Per-OS sandbox is a **threat + engineering** decision; V6 lab targets are read-only code **without** a strong isolation promise. |
| Before code | Local threat model; "guarantees / non-guarantees" doc aligned with `SECURITY-MODEL`; per-OS acceptance criteria. |
| Vehicle | Its own cycle; do not mix with `mass-assignment-lab-v1`-style slices. |

### 2.3 Advanced workshop mode (checkpoints)

| Question | Answer |
|----------|--------|
| Why not V6? | UX orchestration + state; risk of duplicating core logic if poorly cut. |
| Before code | UX criteria; map of existing workshop data; proof that it reuses `workshop*Application`. |
| Vehicle | Separate "workshop" cycle; possibly after more lab targets or CY3-003. |

### 2.4 CY3-003 — localhost UX review

| Question | Answer |
|----------|--------|
| Why not V6? | It is not a lab target; it is a UI product criterion. |
| Before code | Explicit checklist (routes, a11y, hash regressions). |
| Vehicle | Criteria document + small UI slices. |

## 3. Cross-reference

- [`docs/ROADMAP.md`](./ROADMAP.md) — medium/long-term checkboxes and the current backlog.
- [`docs/ROADMAP_PRIORITIZATION_RATIONALE.md`](./ROADMAP_PRIORITIZATION_RATIONALE.md) — why items sit where they sit.
- [`docs/ROADMAP_DEPENDENCY_MAP.md`](./ROADMAP_DEPENDENCY_MAP.md) — what blocks what.
