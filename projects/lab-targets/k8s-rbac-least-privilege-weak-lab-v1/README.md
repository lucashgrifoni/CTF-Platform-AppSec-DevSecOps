# k8s-rbac-least-privilege-weak-lab-v1

Weak K8s RBAC configuration: overly permissive roles violating least privilege.

## What is weak
- ClusterRole with wildcard verbs and resources
- ServiceAccount bound to cluster-admin
- No namespace scoping

## Objective
Apply K8s RBAC least privilege: scope roles to minimum required verbs and resources.
