# An SBOM that answers "are we affected?"

## Root cause

The generator read `package.json`, which only names direct dependencies and version ranges. Most vulnerable packages arrive transitively, and a range cannot tell whether the vulnerable version actually shipped. The SBOM looked complete and answered nothing.

## Fix and rationale

The reference reads the lockfile, which records every installed package with its resolved version and integrity. It skips dev-only packages that are not shipped, writes standard purls (the identifier scanners and advisories match on), converts integrity to hex SHA-512, and names the application. Generating the SBOM in the build from the same lockfile that produced the artifact keeps it true, and `npm sbom --sbom-format cyclonedx` does this for real projects.

## Regression checks

The lab builds an SBOM from a sample lockfile and checks transitive packages, resolved versions, purls with an encoded scope, hashes, the absence of dev packages and the document metadata.
