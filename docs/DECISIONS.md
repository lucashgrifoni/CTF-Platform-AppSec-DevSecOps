# Decisões de arquitetura (ADR leve)

Registro **conciso** de decisões que guiam implementação incremental. Cada entrada: contexto, decisão, consequências.

---

## ADR-001 — Monorepo npm workspaces (sem publicação de pacotes)

**Contexto:** Um único repositório para docs, dados versionados, core, CLI e UI.

**Decisão:** Manter `workspaces` no `package.json` raiz; pacotes internos com versão `0.1.0` e referências locais.

**Consequências:** CI e devs trabalham com um `npm install` na raiz; releases podem versionar o repo como um todo ou por pacote no futuro.

---

## ADR-002 — Contratos em `shared/contracts` com Zod

**Contexto:** CLI, UI, scoring e persistência compartilham JSON.

**Decisão:** Esquemas Zod como fonte de tipos e validação em runtime para dados persistidos e APIs internas.

**Consequências:** Mudanças de contrato são explícitas (schema + tipos inferidos); evita silenciosamente ler estado corrompido.

---

## ADR-003 — Persistência local em JSON (sem SQLite na fundação)

**Contexto:** Suporte Windows/Linux sem compilar extensões nativas; tráfego zero para nuvem.

**Decisão:** Arquivos JSON no diretório de estado do participante, com escrita atômica quando aplicável.

**Consequências:** Escala limitada a uso educacional local (aceitável); migração futura para outro store mantendo os mesmos contratos.

---

## ADR-004 — Validação static-first; execução dinâmica opt-in futura

**Contexto:** Safe-by-default; código do participante não confiável.

**Decisão:** Validadores padrão inspecionam artefatos; execução de binários/código exigirá fase explícita com sandbox e política documentada.

**Consequências:** Alguns desafios “reais” de pipeline podem chegar depois, com ADR próprio.

---

## ADR-005 — Scoring apenas a partir de `ValidationReport`

**Contexto:** Evitar duplicar regra entre validador e pontuação.

**Decisão:** `scoring/engine` (`@appsec/scoring-engine`) recebe apenas saída validada + metadados do manifest (dificuldade, severidade).

**Consequências:** Se o relatório estiver errado, o score reflete isso; correção é no pipeline de validação, não no scoring.

---

## ADR-006 — UI complementar; CLI operacionalmente completa

**Contexto:** Requisito de produto: CLI obrigatória; UI em localhost.

**Decisão:** Toda operação suportada pela UI deve existir na application layer consumível pela CLI; UI não é fonte de verdade.

**Consequências:** Testes de integração podem focar CLI + core; UI pode ser smoke-tested com HTTP local.

---

## ADR-007 — Bind `127.0.0.1` para servidor da UI

**Contexto:** Reduzir superfície em redes locais; reforçar “lab-only”.

**Decisão:** Servidor Express escuta apenas em loopback por padrão; porta por `PORT`.

**Consequências:** Acesso apenas da mesma máquina (ou túnel explícito feito pelo operador — fora do escopo padrão).

---

## ADR-008 — Scripts `npm run ctf` / `test` via `node .../cli.mjs` paths

**Contexto:** Caminhos de projeto no Windows podem conter `&`, quebrando wrappers `.cmd` do npm.

**Decisão:** Scripts invocam `node "node_modules/.../entry"` diretamente.

**Consequências:** Logs de documentação devem usar estes scripts; comportamento portável.

---

## ADR-009 — Challenge packages em `projects/challenges`, catálogo em `projects/catalog`

**Contexto:** Contribuidores adicionam desafios sem alterar o core.

**Decisão:** Conteúdo versionado sob `projects/challenges/`; `projects/catalog/master-challenge-matrix.json` lista inventário; `templates/` para cópia segura.

**Consequências:** CI pode validar integridade referencial (`scripts/validate-catalog.ts` — matriz via `checkMasterMatrixIntegrity` e pastas `projects/challenges/<id>`; `scripts/quality-check.ts` para packages completos).

---

## ADR-010 — Source-of-truth de leaderboard para consumo externo

**Contexto:** O repositório possui duas representações relacionadas a leaderboard:
- store incremental (`leaderboard-store`, arquivo `leaderboard.json`) atualizado no fluxo de submissão;
- read-model derivado (`buildLocalLeaderboardView`) calculado a partir de submissões validadas + catálogo.

Isso pode gerar ambiguidade sobre qual representação deve ser consumida por CLI/UI e por integrações futuras.

**Decisão:** Definir o **read-model derivado** (`LeaderboardView`) como fonte canônica de **consumo externo** (CLI/UI/APIs de leitura).  
O store incremental permanece como mecanismo interno de persistência/compatibilidade do fluxo de submissão.

**Consequências:**
- CLI e endpoint de leaderboard permanecem alinhados com visão determinística derivada.
- O store incremental não deve ser tratado como API pública de leitura canônica.
- Mudanças futuras devem preservar coerência entre submissões persistidas e projeção derivada, com testes focados.
