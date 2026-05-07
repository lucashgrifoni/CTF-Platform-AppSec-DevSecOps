# Compatibility (Linux, Ubuntu, Windows, WSL)

## Strategy

- **Single runtime:** Node.js (LTS recommended) for `cli/`, `ui/`, `platform/`, `scoring/`, `shared/`.
- **No mandatory native dependencies** in the core — better Windows support without compilation.
- **Paths:** consistent use of `path.join`; npm scripts invoke `node "node_modules/.../entry"` to avoid failures with special characters in the project path on Windows.

## Linux and Ubuntu

Recommended primary CI environment. Use bash or any shell compatible with `npm`.

## Windows

- PowerShell and cmd are supported for the commands listed in the README.
- **Git:** watch out for `core.autocrlf` on challenge files that are sensitive to line endings.

## WSL

- **Recommended** when a future challenge depends on typically Unix tooling (make, gnu, etc.) that is not in the core project.
- The core should remain **runnable natively** on Windows whenever possible.

## Local verification

```bash
npm run typecheck
npm test
npm run validate-catalog
```

## Related documentation

- [LOCAL_EXECUTION_MODEL.md](./LOCAL_EXECUTION_MODEL.md)
