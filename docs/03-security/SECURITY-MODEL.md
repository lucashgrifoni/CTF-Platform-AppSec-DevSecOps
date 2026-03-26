# Modelo de Segurança (Lab-only)

Este projeto é educacional e **defensivo** por design.

## Regras de segurança na fundação

- **Sem domínios reais**: a UI roda somente em `localhost`.
- **Sem endpoints de produção**: validações são locais.
- **Sem “instruções ofensivas”**: challenges focam em remediação/hardening e entendimento de causa raiz.
- **Validação safe-by-default**:
  - a fundação usa validação estática (inspeção de arquivos e padrões).
  - execução dinâmica de código do participante só será introduzida com sandbox explícito e políticas claras.

## Evidências

O modelo de evidence bundle é determinístico:
- o bundle referencia `validationReportHash`
- inclui digest dos artefatos anexados
- não depende de serviços externos

## Escopo

O objetivo é ajudar o participante a identificar falhas intencionais e propor correções verificáveis.

