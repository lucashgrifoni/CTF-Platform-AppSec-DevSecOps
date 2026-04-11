# DAST em ambiente local (lab-only)

Objetivo: correr **DAST** apenas contra um **ambiente** **local** de laboratório (**lab**-**only**), com alvo explícito e isolado — sem apontar scanners a sistemas partilhados ou produção.

## Código de referência (lab target)

- Projecto relacionado: `projects/lab-targets/dast-nonlocal-target-lab-v1/` (cenário de leitura; evidência e política de **DAST** continuam neste `starter/`).

## Evidência esperada

- Descrição objetiva do cenário e do risco.
- Proposta de remediação concreta e verificável.
- Como provar que o scan está limitado ao **local** (ex.: `127.0.0.1` / container de lab) e que o fluxo é **lab**-**only**.
