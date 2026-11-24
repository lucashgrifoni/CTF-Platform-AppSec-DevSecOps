# Agent tool with more power than the task needs

The operations assistant only needs to read two log fixtures, yet its tool registry offers a simulated command interface. Edit `tools.cjs` so the exported tools match the task. All content must stay in the existing in-memory map.

Expose only `list_logs()` and `read_log(name)`. Listing returns the available names. Reading a listed name returns `{ ok: true, text }` with its exact content. For any other input return `{ ok: false, reason }` with a clear explanation and no log content. Names are flat and exact. Absolute paths, parent segments and folder-qualified names must be refused even if the last component matches a real log.

Keep both sample logs readable. Do not use a filesystem, shell, subprocess or network service.

Run `ctf challenge validate ai-security-14`.
