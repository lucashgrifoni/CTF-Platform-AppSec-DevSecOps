# Compatibilidade (Linux, Ubuntu, Windows, WSL)

## Estratégia

- **Runtime único:** Node.js (LTS recomendado) para `cli/`, `ui/`, `platform/`, `scoring/`, `shared/`.
- **Sem dependências nativas obrigatórias** no núcleo — melhor suporte Windows sem compilação.
- **Paths:** uso consistente de `path.join`; scripts npm invocam `node "node_modules/.../entry"` para evitar falhas com caracteres especiais no caminho do projeto no Windows.

## Linux e Ubuntu

Ambiente principal de CI recomendado. Use bash ou qualquer shell compatível com `npm`.

## Windows

- PowerShell e cmd suportados para comandos listados no README.
- **Git:** atenção a `core.autocrlf` em ficheiros de desafio sensíveis a quebras de linha.

## WSL

- **Recomendado** quando um desafio futuro depender de ferramentas tipicamente Unix (make, gnu, etc.) que não estejam no projeto core.
- O núcleo deve continuar **runnável nativamente** no Windows enquanto possível.

## Verificação local

```bash
npm run typecheck
npm test
npm run validate-catalog
```

## Documentação relacionada

- [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md)
