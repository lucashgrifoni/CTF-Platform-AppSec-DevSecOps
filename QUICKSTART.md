# Quick Start — AppSec & DevSecOps CTF Platform

Objetivo: obter o primeiro score em < 10 minutos, sem depender de serviços externos.

## Pré-requisitos

- Node.js **22+**
- Git

## Passo 1 — Instalar

```bash
npm install
```

## Passo 2 — Inicializar a plataforma

```bash
npm run ctf -- bootstrap
```

Output esperado: `stateDir=~/.appsec-ctf catalogVersion=2`

Se algo falhar, corre `npm run ctf -- doctor` para ver quais checks falharam.

## Passo 3 — Criar o teu perfil

```bash
npm run ctf -- profile set "O Teu Nome"
```

## Passo 4 — Verificar integridade

```bash
npm run ctf -- doctor
```

14/14 checks devem passar. Se houver falhas, corre `npm run ctf -- bootstrap` de novo.

## Passo 5 — Explorar o catálogo

```bash
# Listar todos os 120 desafios (10 projectos)
npm run ctf -- catalog list

# Filtrar por dificuldade
npm run ctf -- catalog list --difficulty easy

# Filtrar por tag técnica (case-insensitive; repetir --tag para OR)
npm run ctf -- catalog list --tag appsec
npm run ctf -- catalog list --tag api-security
npm run ctf -- catalog list --tag devsecops --tag supply-chain

# Detalhe de um desafio
npm run ctf -- catalog show fix-path-traversal-01
```

## Passo 6 — Tutorial: O teu primeiro desafio

### 6.1 Iniciar o desafio

```bash
npm run ctf -- challenge start fix-path-traversal-01
```

O workspace será criado em `~/.appsec-ctf/workspaces/<profileId>/fix-path-traversal-01/`.

### 6.2 Validar antes de corrigir (para ver o feedback)

```bash
npm run ctf -- challenge validate fix-path-traversal-01
```

Deverás ver `✗ fail | points=0` com os problemas listados.

### 6.3 Corrigir a vulnerabilidade

Abre o workspace e corrige o código vulnerável conforme o feedback da validação.
O desafio `fix-path-traversal-01` tem um `path.join()` vulnerável em `lib/pathResolver.js`.

### 6.4 Validar após a correcção

```bash
npm run ctf -- challenge validate fix-path-traversal-01
```

Output esperado: `✓ pass | points=70`

### 6.5 Criar o evidence bundle

```bash
npm run ctf -- submission init \
  --challenge fix-path-traversal-01 \
  --out ~/.appsec-ctf/bundles/fix-path-traversal-01.json
```

**Importante:** edita o ficheiro gerado e preenche `evidence`, `rootCauseExplanation`, `remediationProposal`, `hardeningProposal` e `references` com a tua análise real antes de submeter. Bundles com placeholders ou texto demasiado curto não recebem bónus de evidência.

### 6.6 Submeter

```bash
npm run ctf -- challenge submit fix-path-traversal-01 \
  --evidence ~/.appsec-ctf/bundles/fix-path-traversal-01.json
```

### 6.7 Ver o leaderboard

```bash
npm run ctf -- leaderboard show
```

## Passo 7 — Modo Workshop (para instrutores)

```bash
# Criar uma track com todos os desafios de um projecto
npm run ctf -- workshop tracks create \
  --id minha-track \
  --title "Web Security" \
  --project web-monolith-security

npm run ctf -- workshop tracks activate minha-track

# Ver estado do coorte
npm run ctf -- workshop status-cohort

# Iniciar modo sequencial
npm run ctf -- workshop start web-monolith-security
```

## Diferença entre `validate` e `validate-full`

| Comando                             | O que verifica                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `challenge validate`                | Validadores do pacote (estrutura e lógica de segurança)                                                 |
| `submission validate --bundle`      | Schema JSON do evidence bundle                                                                          |
| `submission validate-full --bundle` | Schema + qualidade da evidência (root cause, remediation, referências técnicas) + políticas + lab-tests |

O fluxo mínimo recomendado:

```
challenge start → challenge validate → (pass) → submission init → editar bundle → challenge submit
```

## UI Web (localhost)

```bash
npm run ui
# Abre http://127.0.0.1:3000
```

A UI mostra dashboard de progresso, catálogo, leaderboard e estado do workshop.
As acções (iniciar, validar, submeter) são feitas via CLI.

## Tab Completion (autocompletion)

```bash
# bash — adicionar ao ~/.bashrc
eval "$(npm run ctf -- completions bash)"

# zsh — adicionar ao ~/.zshrc
eval "$(npm run ctf -- completions zsh)"

# fish
npm run ctf -- completions fish > ~/.config/fish/completions/ctf.fish
```

## Língua da Interface

Por defeito o CLI usa inglês. Para mudar para Português:

```bash
export CTF_LANG=pt
npm run ctf -- catalog list
```

Ou por sessão: `CTF_LANG=pt npm run ctf -- catalog list`.

## Variáveis de Ambiente

| Variável          | Descrição                                                           |
| ----------------- | ------------------------------------------------------------------- |
| `APPSEC_CTF_HOME` | Directório de estado alternativo (padrão: `~/.appsec-ctf`)          |
| `CTF_DEBUG=1`     | Activar output detalhado para debugging (equivalente a `--verbose`) |
| `CTF_LANG`        | Língua da interface: `en` (padrão) ou `pt`                          |
| `NO_COLOR=1`      | Desactivar cor na saída do CLI                                      |
| `PORT`            | Porta da UI (padrão: 3000)                                          |

## Mais informação

- `docs/CLI_GUIDE.md`
- `docs/UI_GUIDE.md`
- `docs/contracts/SCHEMAS.md`
