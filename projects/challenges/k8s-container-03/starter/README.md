# Least privilege for the report reader

The `report-reader` service account in namespace `reports` runs a job that builds daily reports. It needs to:

- `get`, `list` and `watch` config maps in `reports`;
- `get` one secret, `report-db`, in `reports`.

`rbac.yaml` gives it a ClusterRole with `*` on every API group, resource and verb, bound cluster-wide. If the job is compromised, so is the cluster.

Rewrite `rbac.yaml` so the service account can do exactly what the job needs and nothing else. Keep the service account as it is.

The lab evaluates the manifests locally, like the Kubernetes RBAC authorizer: no cluster is needed.

Validate your workspace with `ctf challenge validate k8s-container-03`.
