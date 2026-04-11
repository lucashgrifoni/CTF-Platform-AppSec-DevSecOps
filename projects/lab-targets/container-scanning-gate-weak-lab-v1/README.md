# container-scanning-gate-weak-lab-v1

Weak container scanning gate: no vulnerability scanning enforced in the pipeline.

## What is weak
- No container image scanning step in CI
- Scanning gate not blocking on critical CVEs
- No SBOM generated from container layers

## Objective
Add a container scanning gate that fails the pipeline on critical/high vulnerabilities.
