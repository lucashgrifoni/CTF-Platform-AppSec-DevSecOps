# QUICKSTART (local-first, 1º sucesso)

Objetivo: **clonar**, fazer **bootstrap**, validar integridade e obter um **primeiro score** sem depender de serviços externos.

## Pré-requisitos

- Node.js **18+** (o CI do repositório valida também com Node **20**; ver `.github/workflows/ci.yml`.)

**Escala do catálogo:** a matriz em `projects/catalog/master-challenge-matrix.json` contém **120** desafios `published` em **10** projectos — o fluxo abaixo funciona para qualquer `challengeId` válido no catálogo.

## 1) Instalar e fazer onboarding automático

```bash
npm install
npm run onboard
```

O `onboard` executa `doctor`, valida o matrix e faz `bootstrap` com defaults seguros (estado local em `~/.appsec-ctf` ou `APPSEC_CTF_HOME`).

## 2) Primeiro fluxo completo (CLI)

```bash
npm run ctf -- profile set "O seu nome"
npm run ctf -- catalog list
npm run ctf -- challenge start fix-path-traversal-01
npm run ctf -- challenge validate fix-path-traversal-01
npm run ctf -- submission init --challenge fix-path-traversal-01 --out ./bundle.json
npm run ctf -- submission validate --bundle ./bundle.json
npm run ctf -- submission score --bundle ./bundle.json
```

Notas:
- `submission init` gera um bundle **válido** com `validationResultHash` correto (derivado de `lastValidation`).
- Para atualizar leaderboard: `npm run ctf -- challenge submit fix-path-traversal-01 --evidence ./bundle.json`.

## 3) UI local (complementar)

```bash
npm run ui
```

Abra `http://127.0.0.1:3000`. A UI é **localhost-only** e usa a mesma camada de aplicação via `/api/*`.

## Mais informação

- `docs/CLI_GUIDE.md`
- `docs/UI_GUIDE.md`
- `docs/contracts/SCHEMAS.md`
