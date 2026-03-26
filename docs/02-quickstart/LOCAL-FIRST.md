# Quickstart Local-first

## Instalar dependências

```sh
npm install
```

## Subir a UI (localhost apenas)

```sh
npm run ui
```

A UI estará em `http://127.0.0.1:3000` por padrão.

## Usar a CLI

Listar comandos:

```sh
npm run ctf -- --help
```

Bootstrap do laboratório:

```sh
npm run ctf -- bootstrap
```

Listar desafios:

```sh
npm run ctf -- list
```

Iniciar e validar um desafio:

```sh
npm run ctf -- start <challengeId>
npm run ctf -- validate <challengeId>
```

