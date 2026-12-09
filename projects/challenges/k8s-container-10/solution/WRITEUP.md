# The storefront does not need an API token

## Root cause

A pod with no `serviceAccountName` runs as `default`, and unless something says otherwise Kubernetes mounts that account's token into every container. The storefront never uses it, but an attacker with code execution can read it and call the API as the account, and every other workload sharing `default` shares those permissions.

## Fix and rationale

The reference declares a dedicated `storefront` service account with `automountServiceAccountToken: false` and repeats the setting on the pod spec. The pod field takes precedence over the account's, so setting both keeps the token out even if one of them is changed later. A dedicated account also means any future RBAC grant applies to this workload alone.

## Regression checks

The lab computes the effective automount setting with the Kubernetes precedence rules, looks for a projected token volume, checks that the pods do not use `default`, and that the storefront keeps its image, port and replicas. A workload that later needs the API should get a short-lived projected token with an audience, not the automounted one.
