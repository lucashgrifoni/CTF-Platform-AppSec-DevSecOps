# Políticas executáveis (lab-only)

Esta pasta guarda **políticas versionadas** referenciadas pelo pipeline de validação (fase incremental).

## Propósito

- Regras transversais: tamanho de arquivos, padrões proibidos em configs, presença de cabeçalhos em documentos de remediação, etc.
- Nada aqui deve depender de segredos, domínios reais ou serviços externos.

## Integração (desenho)

1. O `validation-runtime` aplica políticas **após** checagens estruturais e **junto com** validadores específicos do challenge, agregando `findings` no mesmo `ValidationReport` (ou em etapas compostas antes do scoring).
2. Manifests ou o master matrix podem referenciar ids de política (`policyIds: []`) quando essa funcionalidade estiver implementada.

## Estado atual

Nenhuma política obrigatória é carregada ainda; a pasta existe para contratos de contribuição e evolução sem reestruturar o monorepo.
