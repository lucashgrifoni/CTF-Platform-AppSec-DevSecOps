# Which services ship the compromised version?

An advisory says `lab-colorize` was hijacked: versions `>=4.2.0 <4.2.3 || 5.0.0` contain a credential stealer, and `4.2.3` is clean. The incident lead needs the exact list of affected services within the hour, and `affectedServices(advisory, services)` in `triage.cjs` answers wrongly: it only looks at top-level installs and checks whether the range text contains the version string.

Edit `triage.cjs` so it returns `{ service, version, path }` for every installation of the advisory's package in each service's lockfile (`lock.packages`, lockfile v3) that satisfies the affected range:

- at any depth (`node_modules/a/node_modules/lab-colorize` counts);
- matching versions as semver: comparators `>=`, `>`, `<=`, `<`, `=`, separated by spaces (AND) and `||` (OR); a pre-release such as `4.2.0-beta.1` is lower than `4.2.0`;
- the exact package name only (`lab-colorizer` is a different package).

Validate your workspace with `ctf challenge validate supply-chain-12`.
