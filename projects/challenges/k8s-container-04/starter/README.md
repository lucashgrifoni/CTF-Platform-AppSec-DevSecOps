# Only the flows the shop needs

Namespace `shop` runs three tiers: `app: frontend` (port 3000), `app: api` (port 8080) and `app: db` (PostgreSQL, port 5432). Traffic should flow only like this:

- the ingress controller (namespace `ingress-nginx`) to the frontend on 3000;
- the frontend to the API on 8080;
- the API to the database on 5432;
- every pod in `shop` to kube-dns (`k8s-app: kube-dns` in `kube-system`) on port 53, UDP and TCP.

`network-policies.yaml` currently allows everything. Replace it with NetworkPolicies that start from default deny, for ingress and egress, and allow only these flows. Namespaces carry the standard `kubernetes.io/metadata.name` label.

The lab evaluates the policies locally with Kubernetes NetworkPolicy semantics: no cluster is needed.

Validate your workspace with `ctf challenge validate k8s-container-04`.
