# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Pods run as non-root with `allowPrivilegeEscalation: false`, a read-only root filesystem and dropped capabilities.
- [ ] Images are referenced by digest, scanned in CI, and built so that no secret survives in any layer.
- [ ] Service accounts get minimal RBAC, and token automount is disabled where the pod does not call the API.
- [ ] NetworkPolicies default-deny ingress and egress, and the metadata endpoint is blocked.
- [ ] Secrets are mounted as files from a secrets store rather than passed as environment variables.
- [ ] Admission policies reject privileged pods, host paths and unpinned images.
