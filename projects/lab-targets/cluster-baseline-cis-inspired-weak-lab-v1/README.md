# cluster-baseline-cis-inspired-weak-lab-v1

Weak cluster baseline: multiple CIS-inspired checks failing.

## What is weak
- API server anonymous auth enabled
- etcd not encrypted at rest
- Audit logging disabled
- No PodSecurity standards
- Dashboard exposed without auth

## Objective
Apply cluster baseline hardening using CIS-inspired checks across control plane and nodes.
