# Playable core (subset end-to-end)

## Objetivo

Provar o fluxo completo:

catalog → challenge details → workspace → validação (challenge-specific) → evidence bundle → validação em camadas (submission) → scoring → leaderboard → dashboard

## Challenges implementados (5)

- `fix-path-traversal-01` (Web Monolith Security)
- `api-security-01` (API Security Fundamentals)
- `cicd-security-02` (CI/CD Security)
- `iac-security-02` (IaC Security)
- `k8s-container-01` (Kubernetes and Container Security)

Cada um tem:

- `starter/` (lab-only)
- `validator/validator.js` (validação do workspace)
- `validator/submissionValidator.js` (validação challenge-specific do evidence bundle)
- `policy/` (pack de policies por challenge)
- `lab-tests/run.js` (testes executáveis locais)
- `examples/submission.example.json` (exemplo de bundle — ajustar `profileId` se quiser submeter)

## Execução (CLI)

1) Bootstrap (cria state local, cache do catálogo e garante scaffolds):

```bash
npm run ctf -- bootstrap
```

2) Criar/ativar perfil:

```bash
npm run ctf -- profile set "Alice"
```

3) Ver catálogo e detalhes:

```bash
npm run ctf -- catalog list --project web-monolith-security
npm run ctf -- challenge show api-security-01
```

4) Iniciar e validar um challenge:

```bash
npm run ctf -- challenge start api-security-01
npm run ctf -- challenge validate api-security-01
```

5) Submeter evidence bundle (após implementar o fix no workspace):

```bash
npm run ctf -- submit api-security-01 --evidence <CAMINHO_DO_BUNDLE.json>
```

6) Consultar leaderboard e dashboard:

```bash
npm run ctf -- leaderboard show
npm run ctf -- dashboard build
npm run ctf -- dashboard cohort
```

## Execução (UI)

Inicie a UI local e navegue pelas abas:

- Challenge Catalog / Details
- Workshop Overview (opcional)
- Progress Dashboard
- Local Leaderboard

## Notas de manutenção

- **Source of truth**: `projects/catalog/master-challenge-matrix.json`
- **Policies**: `platform/core` tenta `projects/challenges/<id>/policy/` primeiro; fallback em `policies/packs/secure-config-baselines`
- **Lab tests**: `projects/challenges/<id>/lab-tests/run.js`

