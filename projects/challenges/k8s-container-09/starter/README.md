# A scan gate that actually blocks

Before an image is promoted, the pipeline scans it and calls `gate(report, exceptions, now)` in `scanGate.cjs`. The current gate only fails with ten or more critical findings, and it never reads the exceptions list, so the team stopped trusting it.

Edit `scanGate.cjs` so that it returns `pass: false` when:

- any finding is `CRITICAL`;
- any finding is `HIGH` and has a `FixedVersion`;
- the report is missing or has no `Results` array (a failed scan is not a clean scan).

A finding is ignored only when an exception matches both its `VulnerabilityID` and its `PkgName` and has not expired (`expires` after `now`). Severity may come in any letter case. List each blocking finding as `"CVE-ID:package"` in `blocking`. A clean report, or highs with no fix yet, pass.

Validate your workspace with `ctf challenge validate k8s-container-09`.
