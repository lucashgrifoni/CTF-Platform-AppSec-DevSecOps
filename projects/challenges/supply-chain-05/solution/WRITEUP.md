# Internal packages come from the internal registry

## Root cause

With only `registry=https://registry.npmjs.org/`, npm looked up the internal packages on the public registry. A stranger who publishes `labcorp-utils`, or claims the `@labcorp` scope publicly, with a higher version, gets their install script run in the build: the dependency confusion attack described by Alex Birsan in 2021.

## Fix and rationale

The reference adds `@labcorp:registry=https://npm.lab.internal/`, so every package in the scope resolves internally, and replaces the unscoped `labcorp-utils` with `@labcorp/utils`, because a scope mapping cannot protect a name without a scope. Public packages keep using the public registry. The company should also register the `@labcorp` scope on the public registry so nobody else can own it, and commit a lockfile so installs reuse the resolved URLs and integrity hashes.

## Regression checks

The lab resolves each dependency's registry from `.npmrc` and checks that internal packages resolve internally, none is unscoped, every registry is HTTPS, `express` still comes from the public registry and every version is unchanged.
