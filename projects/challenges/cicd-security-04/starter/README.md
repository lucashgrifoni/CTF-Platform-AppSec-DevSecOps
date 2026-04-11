# Artifact integrity: checksums

Objetivo: garantir **integrity** de artefactos no CI/CD com **checksum** (ou digest) gerado, publicado e **verificado** antes de promoção ou deploy.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/artifact-checksum-not-verified-lab-v1/` (cenário de leitura; evidência e hardening continuam neste `starter/`).

## Evidência esperada

- Geração e verificação de **checksum** (ex.: SHA-256) com falha explícita em mismatch.
- Gate de bloqueio quando a **integrity** do binário não coincidir com o manifesto de release.
- Rastreabilidade de provenance no pipeline.
