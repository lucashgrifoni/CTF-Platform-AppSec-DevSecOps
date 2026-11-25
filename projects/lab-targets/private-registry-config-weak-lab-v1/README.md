# private-registry-config-weak-lab-v1

Weak private registry security configuration: misconfigured authentication and access controls.

## What is weak
- Registry credentials hardcoded or never rotated
- No TLS enforcement for the private registry
- Secure configuration not applied — anonymous pull allowed

## Objective
Apply a secure private registry configuration: enforce TLS, credential rotation, and authenticated access only.
