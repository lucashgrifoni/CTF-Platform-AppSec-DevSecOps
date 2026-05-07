# Playable core (subset end-to-end)

## Goal

Prove the full flow:

catalog → challenge details → workspace → validation (challenge-specific) → evidence bundle → layered validation (submission) → scoring → leaderboard → dashboard

## Implemented challenges (5)

- `fix-path-traversal-01` (Web Monolith Security)
- `api-security-01` (API Security Fundamentals)
- `cicd-security-02` (CI/CD Security)
- `iac-security-02` (IaC Security)
- `k8s-container-01` (Kubernetes and Container Security)

Each one has:

- `starter/` (lab-only)
- `validator/validator.js` (workspace validation)
- `validator/submissionValidator.js` (challenge-specific validation of the evidence bundle)
- `policy/` (per-challenge policy pack)
- `lab-tests/run.js` (locally executable tests)
- `examples/submission.example.json` (bundle example — adjust `profileId` if you want to submit)

## Execution (CLI)

1) Bootstrap (creates local state, the catalog cache, and ensures scaffolds):

```bash
npm run ctf -- bootstrap
```

2) Create/activate a profile:

```bash
npm run ctf -- profile set "Alice"
```

3) Browse the catalog and details:

```bash
npm run ctf -- catalog list --project web-monolith-security
npm run ctf -- challenge show api-security-01
```

4) Start and validate a challenge:

```bash
npm run ctf -- challenge start api-security-01
npm run ctf -- challenge validate api-security-01
```

5) Submit an evidence bundle (after implementing the fix in the workspace):

```bash
npm run ctf -- submit api-security-01 --evidence <BUNDLE_PATH.json>
```

6) View leaderboard and dashboard:

```bash
npm run ctf -- leaderboard show
npm run ctf -- dashboard build
npm run ctf -- dashboard cohort
```

## Execution (UI)

Start the local UI and navigate the tabs:

- Challenge Catalog / Details
- Workshop Overview (optional)
- Progress Dashboard
- Local Leaderboard

## Maintenance notes

- **Source of truth**: `projects/catalog/master-challenge-matrix.json`
- **Policies**: `platform/core` tries `projects/challenges/<id>/policy/` first; falls back to `policies/packs/secure-config-baselines`
- **Lab tests**: `projects/challenges/<id>/lab-tests/run.js`
