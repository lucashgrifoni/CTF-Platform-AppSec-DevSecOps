# private-registry-config-weak-lab-v1

Weak private registry config segura: misconfigured authentication and access controls.

## What is weak
- Registry credentials hardcoded or not rotated
- No TLS enforcement for private registry
- Config segura not applied — anonymous pull allowed

## Objective
Apply private registry config segura: enforce TLS, credential rotation, and authenticated access only.
