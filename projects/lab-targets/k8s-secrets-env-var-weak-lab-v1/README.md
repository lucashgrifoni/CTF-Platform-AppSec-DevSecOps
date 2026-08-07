# k8s-secrets-env-var-weak-lab-v1

Weak K8s secrets handling: sensitive values exposed as env vars instead of mounted volumes.

## What is weak
- Secrets injected as plain env vars — avoid this pattern
- K8s Secrets not encrypted at rest
- Secrets referenced in environment without scoping

## Objective
Migrate from env var injection to volume mounts; enable etcd encryption for K8s secrets.
