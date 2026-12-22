# Release Smoke Policy

**Status:** authoritative for **manual UI smoke** vs **automated checks** when cutting **semver tags** for this monorepo.  
**Scope:** **lab-only**, **localhost UI**, **public** repository — not a production rollout standard.  
**Current release:** see [`CHANGELOG.md`](../CHANGELOG.md); the row of §2 that applies depends on the kind of version bump.

## 1. Purpose

Remove ambiguity: the historical **“strict GO”** language mixed **Git cleanliness**, **`npm ci`**, **manual browser smoke**, and **tag creation**. This policy defines **what is required per release tier** and **what evidence must exist**.

## 2. When manual smoke is required

| Release type | Manual UI smoke (browser) |
|--------------|---------------------------|
| **MAJOR** (x.0.0) | **REQUIRED** — checklist completed, evidence recorded (see §4). |
| **MINOR** (x.y.0) | **REQUIRED** unless maintainer documents **explicit waiver** in release notes with reason (e.g. doc-only delta with no UI/server code change) and the **`quality-and-tests` CI job** green on the tagged commit. |
| **PATCH** (x.y.z) | **RECOMMENDED**; **not blocking** if **only** docs/scripts-without-UI changed **and** `npm run ci:check` green; still **recommended** before any **UI** or **Express** change. |

**v2.0.0 classification:** **MINOR bump in practice for messaging** (2.0.0 is **major semver** per this repo — treat as **MAJOR row**: **manual smoke required** for **full** strict posture; if already shipped without evidence, record **gap honestly** in next release notes or run **retroactive smoke** on `v2.0.0` and attach evidence).

*Pragmatic note:* **v2.0.0** already tagged — this policy applies **going forward** and for **retroactive evidence** if the team wants strict closure.

## 3. What must be checked (manual)

The **baseline route list** is below; the automated equivalent lives in [`e2e/ui-localhost.spec.ts`](../e2e/ui-localhost.spec.ts). Minimum:

- Home loads; **Missions** loads; **Projects** (`#/projects`) loads; **Submit** form + result region; **Ranking** / **Progress** / **Progress dashboard** (`#/dashboard`) / **Workshop** at least **no hard error** on navigation.  
- **Challenge detail** route matches documented hash pattern (`#/challenge?id=…`).

## 4. What evidence must be recorded

- **Date**, **OS**, **browser**, **Git SHA** (of tag or `main` as policy states).  
- **Pass/Fail** per critical row (or attachment/screenshot on Fail).  
- Store: **committed** update to checklist file **or** **GitHub Release** attachment **or** maintainer-only log linked from release notes.

## 5. What automated checks cover

- **`npm run ci:check`:** catalog, architecture guardrails, **TypeScript**, design tokens and contrast, **Vitest**, **Prettier** (scoped files).  
- **CI job `quality-and-tests` (`ci:full`, Playwright included):** **subset** of UI flows on **Ubuntu** — **not** a substitute for maintainer judgment on **a11y**, **visual regressions**, or **local OS quirks**.

## 6. What automated checks do not replace

- **Human perception** of broken layout, confusing errors, or token/profile edge cases.  
- **Windows / macOS** localhost quirks (CI is **Ubuntu**).  
- **`npm ci` on maintainer machine** when that is the **signing** environment — CI green **supplements** but **maintainer** decides equivalence.

## 7. Release decision rule

- **Ship tag** only if: **`ci:full` green** on the **tagged commit** **and** **manual smoke policy** (§2) satisfied **or** **documented waiver** for allowed tiers.  
- **Dependency red flag:** if `npm audit --audit-level=low` (root) reports unresolved findings, resolve them or attach an explicit waiver in the release notes before claiming a **security-conscious** release. CI does not run `npm audit` (see the header of `security-ci-cd.yml`), so run it by hand before the release.

## 8. Maintainer responsibility

The **maintainer** (or delegated human) **owns** manual smoke evidence and **npm ci** confirmation on the **custody machine** when strict closure is required. Bots/agents **prepare** checklists; they **do not** replace human **Pass** on UX.

## 9. Cross-references

- Release readiness checklist: [`RELEASE_READINESS_CHECKLIST.md`](./RELEASE_READINESS_CHECKLIST.md).
- Version policy: [`RELEASE_VERSIONING.md`](./RELEASE_VERSIONING.md).
- Security policy: [`../SECURITY.md`](../SECURITY.md) and security CI workflow [`.github/workflows/security-ci-cd.yml`](../.github/workflows/security-ci-cd.yml).
