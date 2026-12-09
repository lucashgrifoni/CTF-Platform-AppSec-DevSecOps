# The storefront does not need an API token

The `storefront` web application never talks to the Kubernetes API. Even so, every one of its pods runs as the namespace's `default` service account and gets that account's API token mounted at `/var/run/secrets/kubernetes.io/serviceaccount/token`. A remote code execution bug in the storefront would hand that token to the attacker.

Edit `storefront.yaml` so that:

- the pods run as their own service account, declared in the same file in namespace `shop`;
- no API token is mounted, set both on the service account and on the pod spec;
- no token is added back through a projected volume;
- the storefront keeps its image, port 8080 and 3 replicas.

The lab reads the manifest locally: no cluster is needed.

Validate your workspace with `ctf challenge validate k8s-container-10`.
