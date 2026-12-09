# AI findings must point at real code

## Root cause

Model output went into the queue unchecked. Language models produce plausible findings about files and lines that do not exist, and confident dismissals without reasons. Both waste reviewers' time, and a wrong dismissal hides a real vulnerability.

## Fix and rationale

The reference grounds every finding in the repository (file, line and snippet must match), requires a defined verdict and severity, and demands a rationale long enough to be checked, for dismissals as well. The model can still be wrong, but now every claim is verifiable, and a person decides. OWASP's LLM Top 10 calls this overreliance: output must be validated before it drives decisions.

## Regression checks

The lab feeds a non-existent file, a wrong line, an invented snippet, a bare dismissal and a missing severity (all rejected), then a grounded finding and a grounded dismissal (accepted).
