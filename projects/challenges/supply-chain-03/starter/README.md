# An SBOM that answers "are we affected?"

When a new advisory comes out, the team searches the SBOMs of every service to find who ships the affected package. `buildSbom(pkg, lock)` in `sbom.cjs` builds those SBOMs, and last week it missed a vulnerable transitive package entirely.

The current SBOM lists only direct dependencies, with version **ranges** from `package.json`. Edit `sbom.cjs` so the CycloneDX 1.6 document it returns:

- lists every package from `package-lock.json` (lockfile v3, the `packages` map), direct and transitive, except the project itself and packages marked `dev: true`;
- uses the resolved `version` from the lockfile;
- gives each component a `purl` like `pkg:npm/express@5.2.1`, with the scope's `@` encoded as `%40` (`pkg:npm/%40labcorp/money@1.2.0`);
- includes the lockfile `integrity` as a hash: `{ alg: "SHA-512", content: <hex> }` (the lockfile stores base64);
- names the application in `metadata.component`.

Validate your workspace with `ctf challenge validate supply-chain-03`.
