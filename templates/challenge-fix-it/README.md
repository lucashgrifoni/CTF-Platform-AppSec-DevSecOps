# Template: challenge fix-it (lab-only)

Use este modelo para criar um novo pacote em `projects/challenges/<challengeId>/`.

## Passos

1. Copie esta pasta para `projects/challenges/<challengeId>/` (sem o prefixo `challenge-fix-it` no path final).
2. Renomeie e edite `challenge.manifest.example.json` → salve como `challenge.json` no pacote (o repo atual também lista desafios no master matrix — mantenha os dois alinhados).
3. Adicione `starter/`, `validator/`, `docs/` e `lab-tests/` conforme o [CHALLENGE-PACKAGE-SPEC](../../docs/05-challenges/CHALLENGE-PACKAGE-SPEC.md).
4. Use `lab-tests/run.js` no **contrato novo** (`LabTestRunResult`), conforme `docs/LAB_TESTS.md`.
5. Registre o `challengeId` em `projects/catalog/master-challenge-matrix.json`.
6. Rode `npm run ctf -- bootstrap` e valide com `npm run ctf -- list`.

## Segurança

- Sem segredos reais, sem domínios de produção, sem instruções ofensivas.
- Validadores devem ser determinísticos e **lab-only** (sem rede).
