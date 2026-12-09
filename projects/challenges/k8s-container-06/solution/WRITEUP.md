# Unsafe pods never reach a node

## Root cause

The webhook checked one setting on regular containers only. Root containers, privilege escalation, host access, public images, `:latest` and anything in an init container were admitted, so the cluster's only gate let through the most common container escapes.

## Fix and rationale

The reference checks every container type, pod-level and container-level security context, host namespaces, hostPath volumes and image references, and returns every reason at once so the deployer can fix them together. In production, the built-in Pod Security Admission (`restricted` level) covers most of these rules, and Kyverno or Gatekeeper add registry and tag policies. A webhook should fail closed: if it is unavailable, pods are not admitted.

## Regression checks

The lab submits pods with root, escalation, host access, a public registry, `:latest` and untagged images, and a privileged init container (all rejected), then a compliant pod and one pinned by digest (both admitted).
