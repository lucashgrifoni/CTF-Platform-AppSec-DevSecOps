# IaC (Terraform): open ingress (Fix-it)

## Cenário (lab-only, educativo)

O arquivo Terraform contém uma regra de ingress que permite acesso do mundo inteiro (`0.0.0.0/0`).

## Componente afetado

- `main.tf`

## O que revisar

- Regras `ingress` e CIDRs
- Portas expostas

## O que você deve fazer

1. Remover `0.0.0.0/0` (e `::/0` se existir)
2. Restringir a rede conforme o cenário (ex.: CIDR interno/documentado)

## Critérios de aceitação

- Nenhuma ocorrência de `0.0.0.0/0` ou `::/0` em `.tf`

