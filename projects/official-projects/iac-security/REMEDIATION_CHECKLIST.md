# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] No resource is reachable from the internet unless the design says so; ingress rules name sources and ports.
- [ ] Storage blocks public access and is encrypted at rest with a managed key.
- [ ] IAM policies list explicit actions and resources; wildcards are justified or removed.
- [ ] Audit logging is enabled and sent somewhere the workload cannot modify.
- [ ] Secrets come from a secrets manager with rotation; none are written into variables or state.
- [ ] Terraform state is stored remotely, encrypted and access-controlled.
- [ ] Policy-as-code checks run in CI on every plan, and drift is detected between plans.
