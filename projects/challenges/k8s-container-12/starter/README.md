# A control plane that checks who is asking

The lab cluster was built from an old tutorial. `kubelet-config.yaml` (every node) and `kube-apiserver.yaml` (the control plane's static pod) leave the cluster open: the kubelet answers anonymous requests and authorizes everything, the read-only port is open, and the API server accepts anonymous users with `AlwaysAllow`.

Edit both files, following the CIS Kubernetes Benchmark, so that:

- kubelet: anonymous auth off, webhook authentication on (client CA `/etc/kubernetes/pki/ca.crt`), authorization mode `Webhook`, read-only port `0`;
- API server: `--anonymous-auth=false`, `--authorization-mode=Node,RBAC`, the `NodeRestriction` admission plugin, `--profiling=false`, and auditing with `--audit-log-path` and `--audit-policy-file`.

Keep the certificates, the client CA and the API server image. The lab reads both files locally.

Validate your workspace with `ctf challenge validate k8s-container-12`.
