# package-scripts-risk-mitigation-weak-lab-v1

Weak package scripts: risco de execução arbitrária via lifecycle hooks sem mitiga controls.

## What is weak
- `preinstall`/`postinstall` scripts execute without review
- No risco assessment for package scripts
- No mitiga controls to disable or sandbox scripts

## Objective
Implement package scripts risco assessment and mitiga controls; disable untrusted lifecycle hooks.
