# terraform-open-ingress-weak-lab-v1

Exemplo **Terraform** com **ingress** SSH aberto a **`0.0.0.0/0`** (todo o **mundo**). **CIDR** amplo = superfície de ataque desnecessária.

## Uso

- Apoio ao desafio [`iac-security-02`](../../challenges/iac-security-02/).
- O trabalho principal (correcção) permanece no `starter/` desse desafio.

## Ficheiros

- `src/openIngressWeak.tf` — padrão intencionalmente fraco para discussão em laboratório.

## Hardening (leitura)

- **Policy**-as-code, **scan** estático de IaC e **gate** em CI; **review** de mudanças de rede.
