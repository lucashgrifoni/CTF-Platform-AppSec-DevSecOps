# Public Launch Checklist

> Lista completa de ações a executar para publicar a AppSec & DevSecOps CTF Platform como projeto open-source público no GitHub.
>
> Este documento complementa `docs/RELEASE_READINESS_CHECKLIST.md` (que cobre qualidade técnica) com o que depende do GitHub UI / configuração de repositório e não é automatizável localmente.

---

## Pré-requisitos já satisfeitos

- [x] Versão `3.1.0` em `package.json`
- [x] `CHANGELOG.md` contém entrada `## [3.1.0]`
- [x] Gates locais a passar: `typecheck`, `test` (97 testes), `format:check`, `validate-catalog`, `quality:check`
- [x] Workflows hardened com `step-security/harden-runner`, `persist-credentials: false`, permissões mínimas por job
- [x] Jobs Snyk fazem skip limpo quando `SNYK_TOKEN` não está configurado
- [x] `.github/dependabot.yml`, `CODEOWNERS`, `PULL_REQUEST_TEMPLATE.md`, `ISSUE_TEMPLATE/` presentes
- [x] `.gitignore` exclui `/melhorias/` e artefactos de ferramentas (`.cursor`, `.claude`, `.scannerwork`, `.vscode`)
- [x] README contém badges de CI, Security, License, Node, TypeScript, Challenges, Lab-only

---

## Ações requeridas — GitHub UI

### 1. Configurar secrets opcionais (se desejado)

**Settings → Secrets and variables → Actions → Repository secrets**

| Secret | Necessário? | Função |
|---|---|---|
| `SNYK_TOKEN` | Opcional | Ativa jobs SAST Snyk Code e SCA Snyk Open Source. Sem este secret os jobs fazem skip. Obter em https://snyk.io (plano gratuito cobre OSS). |
| `GITLEAKS_LICENSE` | Opcional | Apenas para organizações com licença paga gitleaks-action. Public repos e users individuais não precisam. |

### 2. Ativar GitHub Pages (se o `gitpage/` deve publicar)

**Settings → Pages → Build and deployment → Source: "GitHub Actions"**

O workflow `deploy-github-pages.yml` assume esta configuração. O primeiro push em `main` dispara o deploy automaticamente.

### 3. Configurar branch protection em `main`

**Settings → Branches → Add branch protection rule**

Regra sugerida para `main`:

- [x] **Require a pull request before merging**
  - [x] Require approvals: **1** (ajustar conforme equipa)
  - [x] Dismiss stale pull request approvals when new commits are pushed
  - [x] Require review from Code Owners
- [x] **Require status checks to pass before merging**
  - [x] Require branches to be up to date before merging
  - Status checks (selecionar após o primeiro run dos workflows):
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
- [x] **Do not allow bypassing the above settings** (inclui admins)
- [x] **Restrict force pushes** (bloquear totalmente)
- [x] **Restrict deletions**

### 4. Habilitar Security features

**Settings → Code security and analysis**

- [x] **Dependency graph:** Enable
- [x] **Dependabot alerts:** Enable
- [x] **Dependabot security updates:** Enable
- [x] **Dependabot version updates:** já configurado via `.github/dependabot.yml`
- [x] **Code scanning (CodeQL):** Configure → Advanced (já coberto pelo workflow `security-ci-cd.yml`)
- [x] **Secret scanning:** Enable (grátis em repos públicos)
- [x] **Push protection:** Enable (bloqueia push de secrets conhecidos)

### 5. Habilitar Security Advisories

**Settings → Code security and analysis → Private vulnerability reporting → Enable**

O ficheiro `.github/ISSUE_TEMPLATE/config.yml` já redirecciona reports de vulnerabilidade para GitHub Security Advisories. Também confirme que o link em `SECURITY.md` aponta para a URL correta do repositório.

### 6. Ativar Discussions (recomendado)

**Settings → General → Features → Discussions → Enable**

O template de issues está configurado para deflect perguntas abertas para Discussions, evitando ruído no tracker.

### 7. Configurar About section

**Repository home → About (gear icon)**

- **Description:** `Plataforma educacional defensiva, local-first, para prática de AppSec & DevSecOps — 120 desafios em 10 domínios, lab-only.`
- **Website:** URL do GitHub Pages (após primeiro deploy)
- **Topics:** `appsec`, `devsecops`, `ctf`, `security-training`, `owasp`, `sast`, `sca`, `secure-coding`, `lab-only`, `typescript`, `nodejs`, `education`
- [x] Include in home page

### 8. Licenciamento e legais

- [x] Confirmar `LICENSE` (MIT) está presente na raiz e é reconhecido pelo GitHub
- [x] Verificar que nenhum ficheiro vendoriza código com licença incompatível (GPL, AGPL) — revisão via Trivy/Dependency Review nos workflows

---

## Ações requeridas — Git local

### Sequência recomendada de commits

1. **Commit de hardening de workflows** (já pronto no working tree + gates Snyk):
   ```
   chore(ci): harden workflows — step-security, least-privilege perms, CodeQL, optional Snyk
   ```

2. **Commit de melhorias de documentação e tooling v3.1.0** (submissionCmd help, README, CHANGELOG, package.json):
   ```
   feat(v3.1.0): submission help docs, OSS scaffolding, README badges, CHANGELOG
   ```

3. **Tag anotada:**
   ```bash
   git tag -a v3.1.0 -m "Release 3.1.0 — UX polish, i18n, CI hardening, OSS readiness"
   ```

4. **Push:**
   ```bash
   git push origin main
   git push origin v3.1.0
   ```

### GitHub Release

Após o push da tag:

- **Releases → Draft a new release → Choose a tag: `v3.1.0`**
- **Title:** `v3.1.0 — UX polish, i18n, CI hardening, OSS readiness`
- **Description:** copiar a entrada `## [3.1.0]` do `CHANGELOG.md`
- **Attach binaries:** não aplicável (plataforma é código-fonte executado via `npm`)
- **Set as the latest release:** yes

---

## Smoke post-launch (validação pública)

Numa máquina limpa (ou container), executar como um utilizador novo:

```bash
git clone https://github.com/lucashgrifoni/ctf-platform-appsec-devsecops.git
cd ctf-platform-appsec-devsecops
npm install
npm run ctf -- bootstrap
npm run ctf -- profile set "Smoke Test"
npm run ctf -- catalog list
npm run ctf -- challenge start fix-path-traversal-01
npm run ctf -- challenge validate fix-path-traversal-01
npm run ui   # abrir http://127.0.0.1:3000
```

Esperado:
- Instalação limpa sem erros
- Comandos em inglês por omissão (use `CTF_LANG=pt` para PT)
- Cores activas no terminal
- Validação devolve `✗ fail` com feedback estruturado (workspace ainda não foi corrigido)
- `/api/system/health` devolve `version: "3.1.0"`

---

## Anúncio (opcional)

Canais sugeridos para anúncio:

- LinkedIn — post com screenshots do dashboard e exemplos de desafios
- Dev.to / Medium — artigo com "why" da plataforma e arquitectura local-first
- OWASP local chapters — se aplicável à comunidade
- Reddit r/AppSec, r/devsecops — respeitar regras de self-promotion
- Hacker News — Show HN com link direto ao repositório

Evitar anunciar antes da primeira execução limpa dos workflows completarem com sucesso em `main`.
