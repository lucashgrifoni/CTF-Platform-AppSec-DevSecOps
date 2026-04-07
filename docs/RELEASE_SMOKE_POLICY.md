# Release Smoke Policy

**Status:** authoritative for **manual UI smoke** vs **automated checks** when cutting **semver tags** for this monorepo.  
**Scope:** **lab-only**, **localhost UI**, **private** repository — not a production rollout standard.  
**Next major tag (planned):** **v3.0.0** — apply **MAJOR** row in §2 unless maintainer documents an exception ([`V3_SUCCESS_CRITERIA.md`](./V3_SUCCESS_CRITERIA.md)).

## 1. Purpose

Remove ambiguity: the historical **“strict GO”** language mixed **Git cleanliness**, **`npm ci`**, **manual browser smoke**, and **tag creation**. This policy defines **what is required per release tier** and **what evidence must exist**.

## 2. When manual smoke is required

| Release type | Manual UI smoke (browser) |
|--------------|---------------------------|
| **MAJOR** (x.0.0) | **REQUIRED** — checklist completed, evidence recorded (see §4). |
| **MINOR** (x.y.0) | **REQUIRED** unless maintainer documents **explicit waiver** in release notes with reason (e.g. doc-only delta with no UI/server code change) and **`ci:check` + Playwright job** green on the tagged commit. |
| **PATCH** (x.y.z) | **RECOMMENDED**; **not blocking** if **only** docs/scripts-without-UI changed **and** `npm run ci:check` green; still **recommended** before any **UI** or **Express** change. |

**v2.0.0 classification:** **MINOR bump in practice for messaging** (2.0.0 is **major semver** per this repo — treat as **MAJOR row**: **manual smoke required** for **full** strict posture; if already shipped without evidence, record **gap honestly** in next release notes or run **retroactive smoke** on `v2.0.0` and attach evidence).

*Pragmatic note:* **v2.0.0** already tagged — this policy applies **going forward** and for **retroactive evidence** if the team wants strict closure.

## 3. What must be checked (manual)

Use **`docs/UI_SMOKE_CHECKLIST_V0_2_0.md`** as the **baseline route list** (update title/profile names per version if desired). Minimum:

- Home loads; **Challenge Catalog** loads; **Projects** loads; **Submission** form + result region; **Leaderboard** / **Dashboard** / **Workshop** at least **no hard error** on navigation.  
- **Challenge detail** route matches documented hash pattern (`#/challenge?id=…`).

## 4. What evidence must be recorded

- **Date**, **OS**, **browser**, **Git SHA** (of tag or `main` as policy states).  
- **Pass/Fail** per critical row (or attachment/screenshot on Fail).  
- Store: **committed** update to checklist file **or** **GitHub Release** attachment **or** maintainer-only log linked from release notes.

## 5. What automated checks cover

- **`npm run ci:check`:** catalog, architecture guardrails, **TypeScript**, **Vitest**, **Prettier** (scoped files).  
- **CI `e2e-ui-localhost` (Playwright):** **subset** of UI flows on **Ubuntu** — **not** a substitute for maintainer judgment on **a11y**, **visual regressions**, or **local OS quirks**.

## 6. What automated checks do not replace

- **Human perception** of broken layout, confusing errors, or token/profile edge cases.  
- **Windows / macOS** localhost quirks (CI is **Ubuntu**).  
- **`npm ci` on maintainer machine** when that is the **signing** environment — CI green **supplements** but **maintainer** decides equivalence.

## 7. Release decision rule

- **Ship tag** only if: **`ci:check` green** on the **tagged commit** **and** **manual smoke policy** (§2) satisfied **or** **documented waiver** for allowed tiers.  
- **Dependency red flag:** if **`DEPENDABOT_TRIAGE_*`** marks **BLOCKING NOW**, resolve **before** claiming **security-conscious** patch release (see triage; **v2.0.0** triage: **no retroactive block**).

## 8. Maintainer responsibility

The **maintainer** (or delegated human) **owns** manual smoke evidence and **npm ci** confirmation on the **custody machine** when strict closure is required. Bots/agents **prepare** checklists; they **do not** replace human **Pass** on UX.

## 9. Cross-references

- Historical context: `docs/STRICT_GO_FINAL_REPORT.md`, `docs/FINAL_RELEASE_DECISION.md`.  
- Publication: `docs/RELEASE_PUBLICATION_CHECKLIST_v2_0_0.md`.  
- Version policy: `docs/RELEASE_VERSIONING.md`.
