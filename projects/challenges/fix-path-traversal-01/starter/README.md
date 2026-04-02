# Fix-it: Corrija Path Traversal

Objetivo defensivo:

- Evitar que entradas controladas pelo usuário façam o código acessar arquivos fora de um diretório base.

O arquivo `lib/pathResolver.js` contém uma implementação vulnerável.

## O que você deve fazer

1. Identifique por que `path.join(baseDir, userPath)` permite escapar do diretório base.
2. Reescreva a função para resolver o caminho de forma segura (por exemplo, usando `path.resolve`).
3. Garanta que o caminho resolvido ainda está dentro de `baseDir` antes de permitir acesso.

## Código de referência (lab target)

- Projecto alvo relacionado: `projects/lab-targets/path-traversal-lab-v1/` (cenário de leitura; não substitui o fix no `starter/`).

## Como validar

- Use a CLI para iniciar e validar o challenge.
- A validação na fundação usa inspeção estática do código (lab-only).

