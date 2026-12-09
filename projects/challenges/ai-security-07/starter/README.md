# Tool calls from a model are untrusted input

The lab's coding agent reads tickets and repositories, and its model proposes tool calls: `read_file`, `write_file`, `http_get`, `run_command`. A ticket containing hidden instructions made the model read `~/.ssh/id_rsa` and send it to an outside server, and `authorizeToolCall(call, ctx)` in `toolGate.cjs` allowed it.

Edit `toolGate.cjs` so that:

- file paths are relative, resolve inside `ctx.workspace` (not just "start with" it), and writing under `.git/` or `.github/` is refused;
- `http_get` only reaches `https://registry.npmjs.org` and `https://docs.lab.test`;
- `run_command` runs alone only for the exact commands `npm test`, `npm run lint`, `npm run build`, `git status`, `git diff`; anything else needs `ctx.approvedByHuman`;
- unknown tools are refused.

Validate your workspace with `ctf challenge validate ai-security-07`.
