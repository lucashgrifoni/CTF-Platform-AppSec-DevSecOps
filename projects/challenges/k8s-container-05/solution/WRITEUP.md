# Keep the log shipper off the node

## Root cause

`privileged: true` gives the container every capability and access to host devices. `hostPID` and `hostNetwork` let it see and signal node processes and use the node's network interfaces, and the `hostPath` volume at `/` exposes the node's files, including kubelet credentials. Together they make a container escape trivial.

## Fix and rationale

The reference removes the hostPath volume and the host namespace fields, sets `privileged: false` and `allowPrivilegeEscalation: false`, drops all capabilities, runs as a non-root user with the `RuntimeDefault` seccomp profile and a read-only root filesystem. The buffer stays on an `emptyDir` and the config stays read-only. This matches the Kubernetes Pod Security Standards `restricted` profile.

## Regression checks

The lab checks hostPath, host namespaces, privileged mode and dangerous capabilities, privilege escalation, and that the shipper keeps its image, buffer and config. On a cluster, labelling the namespace `pod-security.kubernetes.io/enforce: restricted` makes the API server reject the old manifest.
