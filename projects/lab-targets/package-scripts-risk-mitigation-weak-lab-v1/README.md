# package-scripts-risk-mitigation-weak-lab-v1

Weak package scripts: risk of execution arbitraria via lifecycle hooks without mitiga controls.

## What is weak
- `preinstall`/`postinstall` scripts execute without review
- No risk assessment for package scripts
- No mitiga controls to disable or sandbox scripts

## Objective
Implement package scripts risk assessment and mitiga controls; disable untrusted lifecycle hooks.
