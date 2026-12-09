# Which services ship the compromised version?

## Root cause

The triage only checked `node_modules/<package>` at the top level and decided with `range.includes(version)`. Transitive copies, which are most installs, were missed, and text matching both missed real versions and could report unrelated ones. In an incident, a wrong list means either an unpatched service or a wasted night.

## Fix and rationale

The reference scans every lockfile location ending in `node_modules/<package>`, parses versions, and evaluates the range with proper comparators, `||` alternatives and pre-release ordering. In practice `npm ls lab-colorize --all` or an SBOM search gives the same answer. The response then pins or overrides the fixed version, rebuilds, rotates any credentials the affected builds could reach, and checks for the advisory's indicators of compromise.

## Regression checks

The lab triages seven services and checks direct and nested hits, the 4.10.0 text trap, the fixed version, a pre-release, a look-alike package name and the exact final list.
