# TLS config: min version/ciphers

Objetivo: reforçar a **config** de TLS, garantindo **min** **version** segura e remoção de **ciphers** fracos.

## Cenário

A configuração **TLS** do serviço não força uma versão mínima (`minProtocolVersion`) e permite **ciphers** obsoletos (RC4, DES, 3DES). Qualquer cliente que negocie versões antigas ou **ciphers** fracos pode estabelecer sessões inseguras.

## Evidência esperada

- Descrição objetiva do cenário e do risco associado à ausência de **min** **version** e à presença de **ciphers** fracos.
- Proposta de remediação concreta: definir `minProtocolVersion: "TLSv1.2"` (ou `"TLSv1.3"`), remover **ciphers** obsoletos da **config**.
- Estratégia de hardening com teste de regressão (ex.: scan de protocolo com `openssl s_client`, CI gate).

## Referência

Lab target: [`tls-min-version-ciphers-weak-lab-v1`](../../../../lab-targets/tls-min-version-ciphers-weak-lab-v1/).
