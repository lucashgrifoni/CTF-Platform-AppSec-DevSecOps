# k8s-secrets-env-var-weak-lab-v1

Weak K8s secrets handling: sensitive values exposed the env var instead of mounted volumes.

## What is weak
- Secrets injected the plain env vars — evitar this pattern
- K8s Secrets not encrypted at rest
- Secrets referenced in environment without scoping

## Objective
Migruntil from env var injection to volume mounts; enable etcd encryption for K8s secrets.
