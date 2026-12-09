# The internal registry only takes trusted publishes

## Root cause

`publish: $anonymous` let anyone on the network replace internal packages, `access: $all` exposed them to unauthenticated clients, and `proxy: npmjs` on the company scope meant a missing version would be fetched from the public registry, where anyone can publish a `@labcorp` look-alike. Listening on `0.0.0.0` bypassed the TLS proxy.

## Fix and rationale

The reference lets only the CI identity publish the company scope, requires authentication to install, removes the uplink from the scope so it can only resolve internally, restricts publishing of other names to admins so nobody can shadow a public package, and binds to localhost behind the TLS proxy. Publishing from CI with provenance, and never from laptops, makes every internal release traceable to a build.

## Regression checks

The lab evaluates anonymous and developer publishes, anonymous reads, the scope's uplink, shadowing a public name and the listen address (all denied or safe), then CI publishing and developer installs (allowed).
