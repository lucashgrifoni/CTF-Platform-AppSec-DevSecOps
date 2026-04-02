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

