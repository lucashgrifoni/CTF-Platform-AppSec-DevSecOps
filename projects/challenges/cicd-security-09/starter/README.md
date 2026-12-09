# Same source, same bytes

The release process rebuilds every artifact on a second, independent runner and compares digests, to detect a compromised build machine. The comparison has never matched once, so people stopped looking. `pack(files, env)` in `pack.cjs` builds the manifest that gets hashed, and it records things that differ on every build.

Edit `pack.cjs` so the digest depends only on the files' contents and their paths inside the project:

- use `env.sourceDateEpoch` (seconds, the commit time, like `SOURCE_DATE_EPOCH`) for every time value; no wall clock;
- no user name or machine-specific absolute paths: paths relative to `env.cwd`, with `/` separators;
- entries in a fixed order (sorted by path).

A changed file must still change the digest.

Validate your workspace with `ctf challenge validate cicd-security-09`.
