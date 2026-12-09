# Least privilege for the report reader

## Root cause

The ClusterRole allowed `*` verbs on `*` resources in `*` API groups, and the ClusterRoleBinding applied it in every namespace. A token stolen from the job could read every secret, exec into any pod and bind itself to `cluster-admin`.

## Fix and rationale

The reference uses a `Role` and a `RoleBinding` in `reports`, so nothing applies outside the namespace. One rule allows `get`, `list` and `watch` on config maps. A second rule allows only `get` on secrets, with `resourceNames: ["report-db"]`. `list` cannot be narrowed by name, so it is not granted on secrets at all.

## Regression checks

The lab evaluates listing secrets, reading another secret, reading kube-system, exec and pod creation, creating a ClusterRoleBinding and changing config maps (all denied), and the job's own calls (allowed). On a cluster, `kubectl auth can-i --list --as=system:serviceaccount:reports:report-reader -n reports` shows the effective permissions, and an admission or CI policy should reject wildcard rules.
