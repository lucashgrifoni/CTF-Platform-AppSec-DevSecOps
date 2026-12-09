# Internal packages come from the internal registry

`invoice-service` depends on three packages the company publishes only to its internal registry, `https://npm.lab.internal/`:

- `@labcorp/billing-core` and `@labcorp/auth-client`;
- `labcorp-utils`, an older package published before the team adopted the `@labcorp` scope. It is also published internally as `@labcorp/utils`, with the same versions.

`npmrc` holds the project's `.npmrc` (the lab keeps it without the leading dot, so it is never mistaken for your own npm configuration). It points every package at the public registry. Anyone who publishes a public package with one of those names, at a higher version, gets their code into the next build.

Edit `npmrc` and `package.json` so that:

- every internal dependency is requested under the `@labcorp` scope, and the scope resolves to the internal registry;
- every registry uses HTTPS;
- public packages such as `express` still come from `https://registry.npmjs.org/`, and every dependency keeps its version.

The lab resolves registries locally, the way npm reads `.npmrc`: nothing is downloaded.

Validate your workspace with `ctf challenge validate supply-chain-05`.
