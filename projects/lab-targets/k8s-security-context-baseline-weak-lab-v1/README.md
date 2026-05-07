# k8s-security-context-baseline-weak-lab-v1

Weak Kubernetes deployment with missing securityContext controls.

## What is weak
- `runAsNonRoot` not set
- `allowPrivilegeEscalation` not set to false
- `privileged` not set to false

## Objective
Apply the securityContext baseline: runAsNonRoot, in the privilege escalation, non-privileged.
