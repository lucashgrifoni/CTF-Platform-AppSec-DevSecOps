# Fraud signals: logging e detecção

Objetivo: definir **fraud signals** acionáveis — **logging** estruturado (sem ruído excessivo nem PII desnecessária) e regras de **detecção** testáveis (velocidade, montante, geografia, etc.).

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/fraud-signals-unstructured-log-lab-v1/` (cenário de leitura; o trabalho principal permanece no `starter/`).

## Evidência esperada

- Catálogo de **signals** relevantes ao negócio e mapa para **logging** + alertas.
- Desenho de **detecção** (regras, limiares, falsos positivos) e privacidade nos eventos.
- Teste de regressão para formato de evento e cobertura mínima de regras.
