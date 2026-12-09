# Guardrails for AI-suggested code

## Root cause

Code assistants tend to suggest the shortest working code, which often disables a control (TLS verification), uses an unsafe shortcut (string-built SQL, `eval`, `origin: true`) or an outdated primitive (MD5, `Math.random`). The guard looked for one pattern, so the rest merged as long as tests passed.

## Fix and rationale

The reference checks added lines for these patterns while leaving their safe equivalents alone, so the signal stays credible. Guardrails like this belong next to SAST, secret scanning and human review, not instead of them: they catch the common, mechanical mistakes cheaply and early.

## Regression checks

The lab feeds one line per pattern (each must be flagged), then the safe equivalents (nothing flagged).
