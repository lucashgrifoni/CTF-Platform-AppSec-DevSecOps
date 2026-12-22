# Module boundaries (current)

## 1. `shared/contracts` (`@appsec/contracts`)

**Can:** types, Zod, IO-free helpers.  
**Cannot:** import `platform/`, `cli/`, `ui/`.

---

## 2. `platform/core` (`@appsec/platform-core`)

### `domain/`

**Can:** pure logic (workshop steps, etc.).  
**Cannot:** import `infrastructure/` or `cli/` / `ui/`.

### `application/` + `services/`

**Can:** use case orchestration; depends on `contracts`, `validation-runtime`, `scoring-engine`, `leaderboard-store`.  
**Cannot:** import `express` or `commander`.

### `infrastructure/`

**Can:** repo paths, local state, file copying, hashing.

---

## 3. `platform/validation-runtime` (`@appsec/validation-runtime`)

**Can:** run validators declared by packages in `projects/challenges/`.  
**Cannot:** compute scores or persist participant state.

---

## 4. `scoring/engine` (`@appsec/scoring-engine`)

**Can:** `calculateScore({ manifest, result, evidence? })`.  
**Cannot:** read the participant's workspace or import `validation-runtime`.

---

## 5. `platform/leaderboard-store` (`@appsec/leaderboard-store`)

**Can:** merge and persist `leaderboard.json`.  
**Cannot:** infer pass/fail of the challenge (uses the already-calculated score).

---

## 6. `cli/`

**Can:** Commander, stdio, exit codes.  
**Cannot:** contain validation rules; only calls `platform/core`.

---

## 7. `ui/`

**Can:** Express on `127.0.0.1`, static assets.  
**Cannot:** duplicate evidence serialization or workspace paths.

---

## 8. `projects/challenges/*`

Versioned content; not an npm package. Read via paths in `platform/core`.

---

## Quick matrix

| From → To | contracts | platform/core | validation-runtime | scoring | leaderboard | cli/ui |
|-----------|-----------|---------------|-------------------|---------|-------------|--------|
| contracts | — | ✗ | ✗ | ✗ | ✗ | ✗ |
| platform/core | ✓ | internal | ✓ | ✓ | ✓ | ✗ |
| validation-runtime | ✓ | ✗ | internal | ✗ | ✗ | ✗ |
| scoring-engine | ✓ | ✗ | ✗ | internal | ✗ | ✗ |
| leaderboard-store | ✓ | ✗ | ✗ | ✗ | internal | ✗ |
| cli / ui | ✓ (opt.) | ✓ | ✗ | ✗ | ✗ | — |

`platform/core` and `validation-runtime` also depend on `platform/policy-runtime` and `platform/lab-tests-runtime`.
