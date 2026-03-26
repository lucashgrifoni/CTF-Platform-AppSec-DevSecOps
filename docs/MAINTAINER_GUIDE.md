# Guia do maintainer — adicionar desafios ponta-a-ponta

## 1. Copiar templates

Use `templates/challenge/` como base (ou `templates/challenge-fix-it/` legado) e coloque o resultado em:

```text
projects/challenges/<challengeId>/
  challenge.json          # manifest alinhado ao schema do catálogo
  starter/                # cópia inicial para o workspace
  validator/              # ex.: validator.js (contrato no CHALLENGE-PACKAGE-SPEC)
  docs/                   # orientação defensiva
```

## 2. Registar no catálogo

Edite `projects/catalog/master-challenge-matrix.json`:

- Adicione o `challengeId` no `projectId` correcto em `projects[].challengeIds`.
- Adicione o bloco do desafio em `challenges[]` com `id`, `title`, `difficulty`, `severity`, `tags`, `validator.entry`.

## 3. Validar localmente

```bash
npm run validate-catalog
npm run ctf -- bootstrap
npm run ctf -- list
npm run ctf -- start <challengeId>
npm run ctf -- validate <challengeId>
```

Corrija o starter validador até `pass` com uma solução de referência **no seu workspace**, não commite a solução no `starter/` (apenas o estado vulnerável inicial).

## 4. Testes

- Preferir teste unitário do validador ou integração mínima em `platform/validation-runtime` quando o desafio for canónico.
- `npm run test` e `npm run typecheck` devem passar.

## 5. Documentação

- Actualize [CHANGELOG.md](../CHANGELOG.md) se o catálogo ou UX mudar.
- Se alterar o contrato do validador, actualize [05-challenges/CHALLENGE-PACKAGE-SPEC.md](./05-challenges/CHALLENGE-PACKAGE-SPEC.md).

## 6. Políticas e testes reutilizáveis

- Políticas transversais executáveis: packs em `policies/packs/` (ex.: `secure-config-baselines`).
- `templates/policy/` é apenas apoio de scaffolding/documentação, não é a fonte operacional do runtime.
- Testes reutilizáveis: `templates/test/`.

## Checklist de segurança

- Sem segredos, sem domínios de produção, sem instruções ofensivas.
- Validador **lab-only**, determinístico, sem chamadas de rede por defeito.
