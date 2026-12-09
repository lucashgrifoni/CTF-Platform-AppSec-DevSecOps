# Review vendored code updates for the usual tricks

The team vendors a few small third-party packages and reviews each update's diff with `reviewDiff(diff)` in `reviewDiff.cjs` before merging. It only looks for `eval(`, so last month's update that posted `process.env` to an unknown host went straight in.

Edit `reviewDiff.cjs` so it returns a finding for each added line that matches:

- `dynamic-code`: `eval(`, `new Function(`, `vm.runIn...`;
- `process-spawn`: `child_process`, `exec`/`execSync`/`spawn`/`execFile`;
- `network`: `http.request`, `https.request`/`get`, `fetch(`, `net.connect`, WebSockets;
- `sensitive-file`: `.npmrc`, `.ssh`, `id_rsa`, `.aws/credentials`, `.git-credentials`, `.env`, `/etc/passwd`;
- `env-harvest`: reading `process.env` broadly, such as `JSON.stringify(process.env)` or `process.env[name]` (reading `process.env.NODE_ENV` is fine);
- `obfuscated`: a string literal of 120+ base64 or hex characters, or a long run of `\x` escapes;
- `install-hook`: a `preinstall`, `install` or `postinstall` entry in `package.json`.

Ordinary code changes raise nothing. Each finding is `{ rule, file, line }`.

Validate your workspace with `ctf challenge validate supply-chain-11`.
