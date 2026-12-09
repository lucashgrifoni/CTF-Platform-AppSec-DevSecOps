# AI findings must point at real code

An AI assistant reviews pull requests and outputs findings, and `acceptTriage(aiOutput, repo)` in `triage.cjs` puts them in the security team's queue. It accepts everything. Last sprint the queue filled with findings in files that do not exist, and a real SQL injection was closed because the model said "false-positive: safe".

Edit `triage.cjs` so a finding is accepted only when:

- its `file` exists in `repo`, its `line` is within that file, and its `snippet` (at least 8 characters) appears on that exact line;
- its `verdict` is `vulnerable` (with a severity of critical, high, medium or low) or `false-positive`;
- its `rationale` has at least 30 characters, so a person can check the reasoning, for dismissals too.

Everything else goes to `rejected` with a reason.

Validate your workspace with `ctf challenge validate ai-security-02`.
