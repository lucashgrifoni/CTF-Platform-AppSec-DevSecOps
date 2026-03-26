# Guia do participante

## Preparação

1. Siga [QUICKSTART.md](../QUICKSTART.md).
2. Defina um perfil local (`profile-set-name`) — usado só **na sua máquina**.

## Fluxo típico

1. `bootstrap` — inicializa estado e cache do catálogo.
2. `list` — escolha um desafio.
3. `start <challengeId>` — copia o **starter** para o workspace em `~/.appsec-ctf/workspaces/<profileId>/<challengeId>/`.
4. Edite os ficheiros no workspace para **remendar** / **endurecer** conforme a descrição do desafio (conteúdo defensivo).
5. `validate <challengeId>` — corre validadores **lab-only**; veja findings no terminal.
6. Quando existir fluxo completo: `submit` com evidence bundle válido.

## UI

Opcional: `npm run ui` e use **apenas** `http://127.0.0.1:<porta>`. A UI delega na mesma lógica que a CLI.

## Dicas

- Leia o `README` dentro do pacote do desafio em `projects/challenges/<id>/`.
- Não introduza segredos reais; use sempre dados fictícios.

## Pontuação

Resumo: [SCORING_MODEL.md](./SCORING_MODEL.md). Leaderboard local: [LEADERBOARD_GUIDE.md](./LEADERBOARD_GUIDE.md).
