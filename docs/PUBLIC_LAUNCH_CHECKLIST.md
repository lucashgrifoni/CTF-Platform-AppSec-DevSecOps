# Public Launch Checklist

> Complete list of actions to perform in order to publish the AppSec & DevSecOps CTF Platform as a public open-source project on GitHub.
>
> This document complements `docs/RELEASE_READINESS_CHECKLIST.md` (which covers technical quality) with what depends on the GitHub UI / repository configuration and is not automatable locally.

---

## Already-satisfied prerequisites

- [x] Version `3.1.0` in `package.json`
- [x] `CHANGELOG.md` contains `## [3.1.0]` entry
- [x] Local gates passing: `typecheck`, `test` (97 tests), `format:check`, `validate-catalog`, `quality:check`
- [x] Workflows hardened with `step-security/harden-runner`, `persist-credentials: false`, minimum permissions per job
- [x] Snyk jobs cleanly skip when `SNYK_TOKEN` is not configured
- [x] `.github/dependabot.yml`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`, `ISSUE_TEMPLATE/` present
- [x] `.gitignore` excludes `/melhorias/` and tooling artifacts (`.cursor`, `.claude`, `.scannerwork`, `.vscode`)
- [x] README contains badges for CI, Security, License, Node, TypeScript, Challenges, Lab-only

---

## Required actions — GitHub UI

### 1. Configure optional secrets (if desired)

**Settings → Secrets and variables → Actions → Repository secrets**

| Secret | Required? | Purpose |
|---|---|---|
| `SNYK_TOKEN` | Optional | Enables the SAST Snyk Code and SCA Snyk Open Source jobs. Without this secret the jobs skip. Obtain at https://snyk.io (the free plan covers OSS). |
| `GITLEAKS_LICENSE` | Optional | Only for organizations with a paid gitleaks-action license. Public repos and individual users do not need this. |

### 2. Enable GitHub Pages (if `gitpage/` should publish)

**Settings → Pages → Build and deployment → Source: "GitHub Actions"**

The `deploy-github-pages.yml` workflow assumes this configuration. The first push to `main` triggers the deploy automatically.

### 3. Configure branch protection on `main`

**Settings → Branches → Add branch protection rule**

Suggested rule for `main`:

- [x] **Require a pull request before merging**
  - [x] Require approvals: **1** (adjust per team)
  - [x] Dismiss stale pull request approvals when new commits are pushed
  - [x] Require review from Code Owners
- [x] **Require status checks to pass before merging**
  - [x] Require branches to be up to date before merging
  - Status checks (select after the first run of the workflows):
    - `GitHub CI/CD / Lint`
    - `GitHub CI/CD / Test`
    - `GitHub CI/CD / Build`
    - `Security CI/CD / SAST - Semgrep`
    - `Security CI/CD / SAST - CodeQL (javascript-typescript)`
    - `Security CI/CD / SAST - CodeQL (python)`
    - `Security CI/CD / SCA - Trivy`
    - `Security CI/CD / IaC and Pipeline - Trivy`
    - `Security CI/CD / Secrets - Trivy`
    - `Security CI/CD / Secrets History - Gitleaks`
    - `Security CI/CD / Workflow Lint - actionlint`
- [x] **Require conversation resolution before merging**
- [x] **Do not allow bypassing the above settings** (includes admins)
- [x] **Restrict force pushes** (block entirely)
- [x] **Restrict deletions**

### 4. Enable Security features

**Settings → Code security and analysis**

- [x] **Dependency graph:** Enable
- [x] **Dependabot alerts:** Enable
- [x] **Dependabot security updates:** Enable
- [x] **Dependabot version updates:** already configured via `.github/dependabot.yml`
- [x] **Code scanning (CodeQL):** Configure → Advanced (already covered by the `security-ci-cd.yml` workflow)
- [x] **Secret scanning:** Enable (free on public repos)
- [x] **Push protection:** Enable (blocks pushes of known secrets)

### 5. Enable Security Advisories

**Settings → Code security and analysis → Private vulnerability reporting → Enable**

The `.github/ISSUE_TEMPLATE/config.yml` file already redirects vulnerability reports to GitHub Security Advisories. Also confirm that the link in `SECURITY.md` points to the correct repository URL.

### 6. Enable Discussions (recommended)

**Settings → General → Features → Discussions → Enable**

The issue template is configured to deflect open-ended questions to Discussions, avoiding noise in the tracker.

### 7. Configure the About section

**Repository home → About (gear icon)**

- **Description:** `Defensive, local-first educational platform for AppSec & DevSecOps practice — 120 challenges across 10 domains, lab-only.`
- **Website:** GitHub Pages URL (after the first deploy)
- **Topics:** `appsec`, `devsecops`, `ctf`, `security-training`, `owasp`, `sast`, `sca`, `secure-coding`, `lab-only`, `typescript`, `nodejs`, `education`
- [x] Include in home page

### 8. Licensing and legal

- [x] Confirm `LICENSE` (MIT) is present at the root and is recognized by GitHub
- [x] Verify that no file vendors code with an incompatible license (GPL, AGPL) — review via Trivy/Dependency Review in the workflows

---

## Required actions — Local Git

### Recommended commit sequence

1. **Workflow hardening commit** (already prepared in the working tree + Snyk gates):
   ```
   chore(ci): harden workflows — step-security, least-privilege perms, CodeQL, optional Snyk
   ```

2. **v3.1.0 documentation and tooling improvements commit** (submissionCmd help, README, CHANGELOG, package.json):
   ```
   feat(v3.1.0): submission help docs, OSS scaffolding, README badges, CHANGELOG
   ```

3. **Annotated tag:**
   ```bash
   git tag -a v3.1.0 -m "Release 3.1.0 — UX polish, i18n, CI hardening, OSS readiness"
   ```

4. **Push:**
   ```bash
   git push origin main
   git push origin v3.1.0
   ```

### GitHub Release

After pushing the tag:

- **Releases → Draft a new release → Choose a tag: `v3.1.0`**
- **Title:** `v3.1.0 — UX polish, i18n, CI hardening, OSS readiness`
- **Description:** copy the `## [3.1.0]` entry from `CHANGELOG.md`
- **Attach binaries:** not applicable (the platform is source code executed via `npm`)
- **Set as the latest release:** yes

---

## Post-launch smoke (public validation)

On a clean machine (or container), run as a new user:

```bash
git clone https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops.git
cd ctf-platform-appsec-devsecops
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Smoke Test"
npm run ctf -- catalog list
npm run ctf -- challenge start fix-path-traversal-01
npm run ctf -- challenge validate fix-path-traversal-01
npm run ui   # open http://127.0.0.1:3000
```

Expected:
- Clean install with no errors
- Commands in English by default (use `CTF_LANG=pt` for PT)
- Active colors in the terminal
- Validation returns `✗ fail` with structured feedback (the workspace has not been fixed yet)
- `/api/system/health` returns `version: "3.1.0"`

---

## Announcement (optional)

Suggested announcement channels:

- LinkedIn — post with dashboard screenshots and challenge examples
- Dev.to / Medium — article about the "why" of the platform and the local-first architecture
- OWASP local chapters — if applicable to the community
- Reddit r/AppSec, r/devsecops — respect self-promotion rules
- Hacker News — Show HN with a direct link to the repository

Avoid announcing before the first clean run of the full workflows succeeds on `main`.
