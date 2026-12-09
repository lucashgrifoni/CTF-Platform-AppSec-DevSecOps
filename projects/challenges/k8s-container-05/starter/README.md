# Keep the log shipper off the node

The `log-shipper` Deployment reads the application's log stream from a ConfigMap-configured source and buffers it on local disk before sending it on. It does not need anything from the node it runs on.

`deployment.yaml` still carries settings from an old debugging session: the pod shares the node's processes and network, runs privileged, and mounts the node's root filesystem at `/host`. A compromised shipper would own the node.

Edit `deployment.yaml` so the pod:

- mounts no `hostPath` volume and does not use `hostPID`, `hostIPC` or `hostNetwork`;
- does not run privileged, adds no node-level capabilities and sets `allowPrivilegeEscalation: false`;
- keeps its image, its `emptyDir` buffer at `/var/lib/shipper` and its read-only config at `/etc/shipper`.

The lab reads the manifest locally: no cluster is needed.

Validate your workspace with `ctf challenge validate k8s-container-05`.
