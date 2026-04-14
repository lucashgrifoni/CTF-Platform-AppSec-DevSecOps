# Lab-only executable tests

Objetivo: testes executáveis locais para:

- validar fixes
- validar hardening
- verificar conformidade mínima
- reduzir risco de regressão

## Contrato (challenge package)

Em `projects/challenges/<challengeId>/lab-tests/run.js` (CommonJS), exporte:

- `runLabTests({ workspacePath, bundle?, manifest })`

Pode retornar:

1) **Novo contrato (preferido)**: `LabTestRunResult` (ver `shared/contracts/src/lab-tests.ts`)
2) **Legacy** (compatível): `{ ok: boolean, findings: Array<{code,message,severity}> }`

> Regra de evolução: para **novos challenges**, use apenas o contrato novo (`LabTestRunResult`).
> O formato legacy é mantido temporariamente apenas para compatibilidade com pacotes já existentes.

## Runner reutilizável

`@appsec/lab-tests-runtime` (`platform/lab-tests-runtime`) carrega e normaliza o resultado:

- converte legacy → `LabTestRunResult`
- output determinístico e estruturado

### Modos de execução

**Modo padrão (mesmo processo):**

```typescript
const result = await runChallengeLabTests({
  manifest,
  challengePackagePath,
  workspacePath,
});
```

**Modo isolado (processo filho — recomendado para testes não-confiáveis):**

```typescript
const result = await runChallengeLabTests({
  manifest,
  challengePackagePath,
  workspacePath,
  isolated: true,
  timeoutMs: 30_000, // padrão: 30s
});
```

## Sandbox (modo `isolated: true`)

Quando `isolated: true`, o runner executa o `run.js` num **processo filho** com:

- **Processo separado** — crash ou saída inesperada não afecta o processo pai
- **Stdin fechado** — sem leitura de input interactivo
- **Ambiente de variáveis limpo** — apenas `PATH`, `HOME` e `WORKSPACE_PATH` são herdados; credenciais e secrets do ambiente pai não são expostos
- **Timeout forçado** (`SIGKILL` ao atingir `timeoutMs`) — padrão 30 segundos
- **Stdout limitado** a 512 KB — previne uso excessivo de memória com output gigante
- **Ficheiros temporários** limpos após execução (success ou falha)

### Requisitos por SO

| SO | Requisito |
|----|-----------|
| Linux / macOS | Node.js 18+ (sem dependências externas) |
| Windows | Node.js 18+ (sem dependências externas) |

O modo isolado usa apenas APIs nativas do Node (`child_process.spawn`, `fs`, `os.tmpdir`), sem depender de Docker, WSL, ou sandbox de SO específico.

> **Limitação conhecida:** O sandbox protege contra crashes e timeouts, mas **não** isola acessos ao filesystem nem ao sistema de rede. O code de `run.js` pode ler ficheiros fora do `workspacePath`. Use apenas com código de confiança (pacotes do repositório).

## Execução

- **CLI**: `npm run ctf -- lab-tests run [filtros...]`
- **Pipeline de validação**: fase `executableTest` do `ValidationResult` (camadas)
- **Workshop**: usa o mesmo workspace; pode ser chamado pela CLI com o perfil ativo

## Regras de segurança (lab-only)

- sem rede
- sem cloud/contas reais
- sem depender de sistemas de produção
- evitar shell; prefira APIs Node e inspeção local do workspace

## Como adicionar um novo teste

1. Crie `lab-tests/run.js` no package do desafio.
2. Implemente checks pequenos e focados (casos).
3. Retorne `LabTestRunResult` com casos explícitos, severidade e mensagens educativas.
4. Mantenha determinismo (sem random, sem tempo, sem rede).
