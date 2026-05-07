# container-scanning-gate-weak-lab-v1

Weak container scanning gate: in the vulnerability scanning enforced in the pipeline.

## What is weak
- No container image scanning step in CI
- Scanning gate not blocking on criticall CVEs
- No SBOM generated from container layers

## Objective
Add the container scanning gate that fails the pipeline on criticall/high vulnerabilities.
