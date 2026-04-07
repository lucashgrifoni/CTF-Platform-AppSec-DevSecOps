# Política de segurança

## Âmbito

Este repositório descreve uma plataforma **educacional** e **local**. O código e os desafios são para **laboratório**, com falhas **intencionais** em contexto controlado.

## Como reportar vulnerabilidades no projeto

Se encontrar uma vulnerabilidade **acidental** no código da plataforma (por exemplo, exposição indevida fora do modelo lab-only):

1. **Repositório em GitHub (público):** use [**Security advisories**](https://docs.github.com/en/code-security/security-advisories) do próprio repositório, se estiver activado; caso contrário, abra um **issue** público com título prefixado `[security]` e **sem** incluir exploit completo contra terceiros — descreva o impacto no modelo *localhost / lab-only*.
2. **Outros forges:** abra um ticket privado ao mantenedor ou um issue com o prefixo `[security]`, conforme a política do projeto.
3. **Contribuintes:** não use o repositório para coordenar ataques a sistemas sem autorização; ver [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md).

Inclua:

- Descrição curtamente reproduzível
- Impacto limitado ao modelo threat (local / participante na mesma máquina)

## O que **não** é objectivo desta política

- Não fornecemos suporte para usar os materiais contra sistemas sem autorização.
- Não aceitamos relatórios de “como explorar” infra-estruturas reais usando este repo.

## Dependências e alertas (Dependabot / npm audit)

O repositório pode apresentar **avisos** no GitHub (**Dependabot**) ou em `npm audit`. **Não** assuma “zero vulnerabilidades” só porque o produto é lab-only — ver triagem em [**docs/DEPENDABOT_TRIAGE_v2_0_0.md**](docs/DEPENDABOT_TRIAGE_v2_0_0.md). A **sequência de remediação** planeada para o próximo marco (**v3.0.0**) está em [**docs/V3_EXECUTION_ORDER.md**](docs/V3_EXECUTION_ORDER.md) e [**docs/H1_PREPARATION_PLAN.md**](docs/H1_PREPARATION_PLAN.md).

## Relação com [docs/SECURITY_GUARDRAILS.md](docs/SECURITY_GUARDRAILS.md)

Os guardrails explicam limites éticos e técnicos do laboratório; leia-os antes de contribuir com conteúdo ou código.
