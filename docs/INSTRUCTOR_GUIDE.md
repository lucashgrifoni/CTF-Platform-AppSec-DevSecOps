# Guia do instrutor

## Objectivo

Conduzir uma sessão **local** com foco em análise defensiva, evidência e remediação, usando a CLI como referência operacional.

## Antes da sessão

1. Peça aos participantes Node LTS + clone do repo + `npm install`.
2. Confirmem `npm run validate-catalog` e `npm run ctf -- bootstrap`.
3. Definam perfis com nomes acordados (sem dados sensíveis).

## Durante a sessão

- **Workshop:** use o fluxo descrito em [WORKSHOP_GUIDE.md](./WORKSHOP_GUIDE.md) — passos `plan → workspace → validate → submit` sem duplicar lógica do core.
- **Tracks (novo):** crie e ative um track para selecionar subconjuntos por filtros (project/difficulty/severity/tags/status) e monitorar a coorte local.

```bash
npm run ctf -- workshop tracks create --id ws-foundations --title "Fundamentos" --project foundations --severity high
npm run ctf -- workshop tracks activate ws-foundations
npm run ctf -- workshop status-cohort
npm run ctf -- dashboard cohort
```

- **Export (novo):** exporte resultados locais (track + coorte + leaderboard) para partilha consciente.

```bash
npm run ctf -- workshop export --out ./workshop-export.json
```
- **Encoraje:** root cause, evidência citável, remediação mínima necessária.
- **Proíba** uso dos materiais contra sistemas não autorizados (ver [SECURITY_GUARDRAILS.md](./SECURITY_GUARDRAILS.md)).

## Materiais por desafio

Cada pacote vive em `projects/challenges/<id>/`: documentação em `docs/` ou README do starter; validadores não devem depender da Internet.

## Após a sessão

- Opcional: recolher exports do leaderboard (ficheiro JSON local de cada máquina) para discussão — sem centralização obrigatória no núcleo actual.

## Limitações actuais

Dashboard rico e políticas globais ainda são incrementais; consulte [ROADMAP.md](./ROADMAP.md).
