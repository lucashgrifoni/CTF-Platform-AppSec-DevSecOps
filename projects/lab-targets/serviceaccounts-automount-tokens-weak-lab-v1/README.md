# serviceaccounts-automount-tokens-weak-lab-v1

Weak ServiceAccounts configuration: automount tokens enabled unnecessarily.

## What is weak
- `automountServiceAccountToken: true` (default)
- All pods receive SA tokens even when not needed
- ServiceAccounts with excessive permissions

## Objective
Disable automount tokens where not required; apply scoped ServiceAccounts.
