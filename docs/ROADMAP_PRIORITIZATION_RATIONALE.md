# Roadmap Prioritization Rationale

**Status (2026-03-30):** the rationale below remains valid as a record; the applied PA backlog has been completed.

## 1. How priority was assigned
- **P0**: structural/documentation ambiguity with high impact on immediate engineering decisions.
- **P1**: meaningful technical risk reduction for the next cycle, with executable scope.
- **P2**: important improvements, but dependent on decisions already stabilized.
- **P3**: QoL and incremental gains without architectural blockers.

## 2. Why "do now" vs "schedule later"
- **Do now** when:
  - it reduces immediate structural risk;
  - it unblocks several tracks;
  - it fits in an XS/S slice with clear verification.
- **Schedule later** when:
  - it depends on prior discovery/hardening;
  - the scope is M/L without proportional short-term benefit;
  - it mixes multiple risk axes (avoided by change-control discipline).

## 3. Priority bucket rationale
- **P0**
  - `PA-000`: consistent documentation semantics avoids wrong decisions early in the cycle.
  - `PA-001`: without a defined source-of-truth, any leaderboard evolution can introduce drift.
- **P1**
  - `PA-003/PA-004/PA-005`: UI modularization reduces a real hotspot without a rewrite.
  - `PA-006/PA-007/PA-008`: typing at the boundaries reduces silent regressions in CLI/workshop.
  - `PA-009/PA-010/PA-011`: dynamic execution is a hardening area with operational risk.
- **P2**
  - `PA-012/PA-014/PA-015/PA-017`: high value, but better after stabilizing the P0/P1 decisions.
- **P3**
  - `PA-018/PA-019`: real benefits, but not critical for immediate structural risk.

## 4. Tradeoffs made
- We chose **not** to prioritize a frontend rewrite: high risk, low incremental control.
- We chose discovery before deep hardening on plugin/validator to avoid speculative solutions.
- We chose to separate structure docs from QoL to keep traceability and rollback simple.
- We chose to defer guardrail automations (`PA-017`) until the leaderboard architectural decision is stabilized.

## 5. Why controlled evolution is better than a broad rewrite here
- The current state is already functional and verifiable; a broad rewrite would increase regression risk without evidence of need.
- Localized residual debt exists and is treatable in small slices with objective acceptance criteria.
- Recent successful remediation history proves the incremental approach works in this repository.
- Wave + dependency governance keeps the architecture intact while improving the capacity to evolve.
