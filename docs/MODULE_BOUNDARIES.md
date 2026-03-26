# Fronteiras entre módulos (actual)

## 1. `shared/contracts` (`@appsec/contracts`)

**Pode:** tipos, Zod, helpers sem IO.  
**Não pode:** importar `platform/`, `cli/`, `ui/`.

---

## 2. `platform/core` (`@appsec/platform-core`)

### `domain/`

**Pode:** lógica pura (workshop steps, etc.).  
**Não pode:** importar `infrastructure/` ou `cli/` / `ui/`.

### `application/` + `services/`

**Pode:** orquestração de casos de uso; depende de `contracts`, `validation-runtime`, `scoring-engine`, `leaderboard-store`.  
**Não pode:** importar `express` ou `commander`.

### `infrastructure/`

**Pode:** paths do repo, estado local, cópia de ficheiros, hash.

---

## 3. `platform/validation-runtime` (`@appsec/validation-runtime`)

**Pode:** executar validadores declarados pelos pacotes em `projects/challenges/`.  
**Não pode:** calcular pontuação ou persistir estado do participante.

---

## 4. `scoring/engine` (`@appsec/scoring-engine`)

**Pode:** `calculateScore(manifest, report)`.  
**Não pode:** ler workspace do participante nem importar `validation-runtime`.

---

## 5. `platform/leaderboard-store` (`@appsec/leaderboard-store`)

**Pode:** merge e persistência de `leaderboard.json`.  
**Não pode:** inferir pass/fail do desafio (usa score já calculado).

---

## 6. `cli/`

**Pode:** Commander, stdio, exit codes.  
**Não pode:** conter regra de validação; só chama `platform/core`.

---

## 7. `ui/`

**Pode:** Express em `127.0.0.1`, assets estáticos.  
**Não pode:** duplicar serialização de evidence ou paths de workspace.

---

## 8. `projects/challenges/*`

Conteúdo versionado; não é pacote npm. Lido via paths em `platform/core`.

---

## Matriz rápida

| De → Para | contracts | platform/core | validation-runtime | scoring | leaderboard | cli/ui |
|-----------|-----------|---------------|-------------------|---------|-------------|--------|
| contracts | — | ✗ | ✗ | ✗ | ✗ | ✗ |
| platform/core | ✓ | interno | ✓ | ✓ | ✓ | ✗ |
| validation-runtime | ✓ | ✗ | interno | ✗ | ✗ | ✗ |
| scoring-engine | ✓ | ✗ | ✗ | interno | ✗ | ✗ |
| leaderboard-store | ✓ | ✗ | ✗ | ✗ | interno | ✗ |
| cli / ui | ✓ (opc.) | ✓ | ✗ | ✗ | ✗ | — |
