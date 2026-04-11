# Build reproducível: checks básicos

Objetivo: tornar o **build** **reproduc**ível (mesmo input → mesmo output) com **checks** **sicos** (básicos): toolchain fixa, dependências fechadas, imagens com digest quando aplicável.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/build-repro-nonpinned-base-lab-v1/` (cenário de leitura; evidência e política de **build** continuam neste `starter/`).

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- Como detectar drift de **build** entre máquinas ou entre CI e local (ex.: diff de lockfile, digest de imagem).
