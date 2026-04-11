# IaC (Terraform): open ingress (Fix-it)

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/terraform-open-ingress-weak-lab-v1/` (mesmo anti-padrão em `.tf`; a correcção continua neste `starter/main.tf`).

## Cenário (lab-only, educativo)

O arquivo **Terraform** contém uma regra de **ingress** que permite acesso do **mundo** inteiro (**exposto** via **`0.0.0.0/0`** e **CIDR** demasiado amplo).

## Componente afetado

- `main.tf`

## O que revisar

- Regras `ingress` e CIDRs
- Portas expostas

## O que você deve fazer

1. Remover `0.0.0.0/0` (e `::/0` se existir)
2. **Restringir** a rede conforme o cenário (ex.: **CIDR** interno/documentado) e aplicar **least** **privilege**

## Fix-it — vocabulário útil na submissão

- **Policy**-as-code, **scan** de IaC, **gate** em pipeline e **review** de PR para evitar regressão de regras abertas.

## Critérios de aceitação

- Nenhuma ocorrência de `0.0.0.0/0` ou `::/0` em `.tf`

