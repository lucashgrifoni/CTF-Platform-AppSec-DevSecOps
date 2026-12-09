# Install scripts need approval

Most malicious npm packages do their damage in a lifecycle script that runs during `npm install`, before anyone imports the code. The team runs installs with scripts disabled and uses `unapprovedScripts(packages, allowlist)` in `installGate.cjs` to list the packages that would need their scripts run. A person reviews each one and adds it to the allowlist as `name@version`.

The gate has holes: it only looks at `postinstall`, and it approves a package by name, so any future version of an approved package is approved too.

Edit `installGate.cjs` so it returns `name@version` for every package that:

- has a non-empty `preinstall`, `install` or `postinstall` script, or a `prepare` script when the package comes from git (`resolved` starting with `git+`, `git:` or `github:`);
- is not in the allowlist with exactly that version. Allowlist entries without an exact version (`esbuild`, `pkg@*`, `pkg@^2.0.0`) approve nothing.

Packages with only `test` or `build` scripts, and registry packages with `prepare`, are not flagged.

Validate your workspace with `ctf challenge validate supply-chain-10`.
