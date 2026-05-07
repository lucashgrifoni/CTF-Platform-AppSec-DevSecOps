# Local-first Quickstart

## Install dependencies

```sh
npm install
```

## Start the UI (localhost only)

```sh
npm run ui
```

The UI will be available at `http://127.0.0.1:3000` by default.

## Use the CLI

List commands:

```sh
npm run ctf -- --help
```

Bootstrap the lab:

```sh
npm run ctf -- bootstrap
```

List challenges:

```sh
npm run ctf -- list
```

Start and validate a challenge:

```sh
npm run ctf -- start <challengeId>
npm run ctf -- validate <challengeId>
```
