# Modelo de Segurança (Lab-only)

Este projeto é educacional e **defensivo** por design.

## Regras de segurança na fundação

- **Sem domínios reais**: a UI roda somente em `localhost`.
- **Sem endpoints de produção**: validações são locais.
- **Sem “instruções ofensivas”**: challenges focam em remediação/hardening e entendimento de causa raiz.
- **Validação safe-by-default**:
  - validação estrutural e contratos explícitos por schema;
  - execução dinâmica com timeout e falha contextualizada por fase;
  - falha operacional em plugin/validator resulta em `fail` rastreável, não em erro opaco.

## Execução dinâmica: garantias e limites

### Garantias atuais
- timeouts em fases dinâmicas críticas de validação;
- códigos de erro/finding explícitos para load/execução inválida;
- feedback por fase (`challenge_specific`, `policy`, `executable_test`).

### Limites atuais (não-garantias)
- não há sandbox de processo/SO nesta fase;
- partes do runtime ainda executam no mesmo processo Node;
- bridge legado de lab-tests permanece por compatibilidade.

Consulte o detalhe operacional em `docs/PA011_VALIDATOR_PLUGIN_SECURITY_MODEL.md`.

## Evidências

O modelo de evidence bundle é determinístico:
- o bundle referencia `validationReportHash`
- inclui digest dos artefatos anexados
- não depende de serviços externos

## Escopo

O objetivo é ajudar o participante a identificar falhas intencionais e propor correções verificáveis.

