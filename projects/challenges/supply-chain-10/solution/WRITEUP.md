# Install scripts need approval

## Root cause

The gate only checked `postinstall`, so a `preinstall` or `install` script ran unreviewed, and git dependencies run `prepare` on the installing machine. Approval by name meant a compromised maintainer could publish a new version of an approved package and its script would run in every build.

## Fix and rationale

The reference checks every install-time hook, adds `prepare` for git dependencies, and approves only exact `name@version` entries, so each new release goes back to review. Loose entries (`*`, ranges, bare names) approve nothing. Together with `ignore-scripts=true` in the project's npm configuration and a committed lockfile, a dependency's code only runs at install time after a person has looked at that exact release.

## Regression checks

The lab feeds a lockfile with preinstall, install, git prepare and an approved package that moved to a new version (all flagged), a loose allowlist (approves nothing), and approved releases plus packages with only test, build or registry prepare scripts (not flagged).
