# The internal registry only takes trusted publishes

The company runs a Verdaccio-style private registry, configured in `registry.json`. Package rules are matched by name, first match wins, and each rule says who may `access` (install), `publish` and `unpublish`, and whether to `proxy` to the public npm uplink. Values can be `$all`, `$anonymous`, `$authenticated`, a user name or a group.

Today anyone can publish `@labcorp/*` packages without logging in, anyone can download them, the scope falls through to the public registry when a version is missing (dependency confusion), and the server listens on every interface.

Edit `registry.json` so that:

- only the `ci-publisher` user publishes `@labcorp/*`, only signed-in users install them, and the scope has **no** `proxy`;
- other packages are installed by signed-in users through the `npmjs` uplink, and only `registry-admins` may publish them;
- the server listens on `127.0.0.1` (a TLS reverse proxy sits in front).

Validate your workspace with `ctf challenge validate supply-chain-07`.
