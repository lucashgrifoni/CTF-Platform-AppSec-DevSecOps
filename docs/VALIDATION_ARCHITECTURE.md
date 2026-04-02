# Arquitetura de validação (camadas)

**Ordem de orquestração** (submissão): alinhada a `validateSubmissionAllLayers` em `platform/validation-runtime/src/submissionValidation.ts` e ao panorama em [ARCHITECTURE.md](./ARCHITECTURE.md) (§ Validação — pipeline A vs. gates `ci:check`).

Objetivo: validar submissões de forma **forte, explicável, determinística e local-first**, com separação clara entre:

- **orquestração** (runtime comum)
- **conteúdo específico do desafio** (pluggable por package)
- **políticas reutilizáveis** (isoladas de regras do desafio)
- **testes lab-only** (seguros por defeito)

## Contrato de saída

Todas as validações produzem um `ValidationResult` (ver `shared/contracts/src/validation-result.ts`) com 4 camadas:

- `structural`
- `challengeSpecific`
- `policy`
- `executableTest`

Cada camada produz um `PhaseValidationBlock` com:

- `phaseStatus`: `passed | failed | skipped`
- `findings`: itens normalizados (`code`, `message`, `severity`)
- `executedAt` quando aplicável

O resultado final inclui:

- **`finalDecision`**: `pass | fail`
- **`feedback`**: lista agregada e explicável com `phase` para UI/CLI.

## Runtime (orquestração)

Implementação em `platform/validation-runtime/src/submissionValidation.ts`:

1. **Structural** (fail-fast)
   - valida `EvidenceBundleSchema`
   - valida `validationResultHash` determinístico
2. **Challenge-specific**
   - tenta carregar `validator/submissionValidator.js` do package do desafio
   - se não existir, aplica checks genéricos (ex.: mínimos de conteúdo e consistência)
3. **Policy**
   - executa um pack de políticas (JSONs) sobre o workspace local (quando fornecido)
   - na fundação, inclui regra lab-only `max_file_bytes`
4. **Executable lab-only tests**
   - tenta carregar `lab-tests/run.js` do package do desafio e executar testes seguros no workspace

Camadas são **componíveis**: se uma camada não tem inputs suficientes (ex.: sem `workspacePath`), ela retorna `skipped`.

## Guardrails de execução dinâmica (estado atual)

- Timeouts aplicados em fases dinâmicas (challenge-specific/policy/executable tests).
- Falhas de execução/carga retornam findings com códigos explícitos (ex.: `validator-execution-failed`, `policy-execution-failed`), mantendo `ValidationResult` íntegro.
- Em caso de erro operacional, o comportamento padrão é `fail` com feedback acionável por fase.
- Limite conhecido: ainda sem sandbox forte de processo/SO (mesmo processo Node em partes do runtime).

## Como adicionar validação específica de submissão a um desafio

No package `projects/challenges/<challengeId>/`, crie:

### `validator/submissionValidator.js` (opcional)

Export CommonJS:

- `validateSubmission({ bundle, manifest, workspacePath? })`

Retorno:

- `{ ok: boolean, findings: Array<{code,message,severity}>, evidenceHints?: string[] }`

Regras:

- determinístico (sem rede, sem random)
- lab-only e seguro por defeito
- não executar comandos externos por shell (a menos que isolado e justificado)

### `lab-tests/run.js` (opcional)

Export CommonJS:

- `runLabTests({ workspacePath, bundle, manifest })`

Retorno:

- `{ ok: boolean, findings: Array<{code,message,severity}> }`

Os testes devem:

- validar comportamento do fix/hardening
- reduzir risco de regressão
- manter-se **local** (sem rede)

## Políticas

Packs executáveis ficam em `policies/packs/*` e são reutilizáveis entre desafios.
`templates/policy/*` é apenas base de modelagem/scaffold, não caminho operacional de execução.

Na fundação, a regra suportada é:

- `max_file_bytes` com `value` e `scope`

Evolução prevista: CI/CD, IaC e Kubernetes/config, adicionando novos tipos de regra mantendo o contrato de findings estável.

## Testes automatizados

Base:

- `platform/validation-runtime/src/submissionValidation.test.ts`

Cobrem:

- falha estrutural por schema inválido
- falha estrutural por hash inválido
- carregamento de `submissionValidator.js` quando presente

