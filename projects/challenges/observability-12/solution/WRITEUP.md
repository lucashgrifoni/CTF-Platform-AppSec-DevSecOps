# A detection rule with tests

## Root cause

The rule matched a single word in the command line. Legitimate certutil uses and unrelated programs that mention it all matched, so the alert was noise and got muted, which is worse than having no rule, because people believe it covers the technique.

## Fix and rationale

The reference requires the image to be `certutil.exe`, a download option (`urlcache` or `verifyctl`, which covers both `-` and `/` forms) and an HTTP or HTTPS URL. Each condition removes a class of false positives without losing the technique (MITRE ATT&CK T1105, Ingress Tool Transfer). Keeping positive and negative samples next to the rule, and running them in CI, is what makes detection-as-code work: a change that breaks either side fails the build.

## Regression checks

The lab runs three download variants (must alert) and three routine or unrelated commands (must not), and checks the rule keeps its metadata.
