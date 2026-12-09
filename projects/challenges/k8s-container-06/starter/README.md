# Unsafe pods never reach a node

The lab cluster sends every new Pod to `admit(pod)` in `admission.cjs`, a validating admission webhook. Today it only rejects privileged containers.

Edit `admission.cjs` so it rejects (`allowed: false`, with a reason) a pod that:

- runs any container as root: `runAsNonRoot` (on the container or the pod) must be `true`, and `runAsUser` must not be 0;
- lets any container gain privileges: `allowPrivilegeEscalation` must be `false`;
- uses `hostPath` volumes, `hostNetwork`, `hostPID` or `hostIPC`;
- pulls an image from outside `registry.lab.local/`, or without a version tag or digest (`:latest` counts as no version).

Check init containers and ephemeral containers too. A compliant pod, including one with an image pinned by digest, is admitted.

Validate your workspace with `ctf challenge validate k8s-container-06`.
