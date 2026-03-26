# Modelo de execução local

## Processos

| Processo | Comando | Função |
|----------|---------|--------|
| CLI | `npm run ctf -- …` | Núcleo operacional. |
| UI | `npm run ui` | Complemento em **127.0.0.1**. |

Partilham o mesmo estado em `APPSEC_CTF_HOME` ou `~/.appsec-ctf`.

## Bootstrap

1. Valida e cacheia `projects/catalog/master-challenge-matrix.json`.
2. Garante ficheiros base de estado (`profiles.json`, `progress.json`, …).

## Fluxo de desafio

1. `start` copia `projects/challenges/<id>/starter/` → `workspaces/<profileId>/<id>/`.
2. `validate` executa o validador do pacote; actualiza `progress.json`.
3. `submit` (quando usar) grava evidence e pode actualizar `leaderboard.json`.

## Localhost-only

- UI: host **127.0.0.1**, porta `PORT` (default 3000).
- Sem dependência de SaaS para o núcleo documentado aqui.

## Artefactos de estado

Ver pasta de runtime do participante (não versionada por defeito). Opcional: [../local-data/README.md](../local-data/README.md).
