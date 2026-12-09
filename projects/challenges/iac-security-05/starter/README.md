# Catch changes made outside Terraform

A nightly job compares what Terraform expects with what the cloud reports, using `detectDrift(desired, actual)` in `drift.cjs`. Both arguments map a resource address to its attributes. Last week someone opened SSH to the world in the console, and the job reported nothing.

Edit `drift.cjs` so it returns a finding for:

- any changed attribute, including inside nested objects and lists (`kind: "changed"`, with `path` starting at the top attribute, for example `ingress` or `versioning.enabled`);
- a managed resource that no longer exists (`kind: "missing"`);
- a resource that exists but Terraform does not manage (`kind: "unmanaged"`).

Do not report noise: the order of rules in a list, and the provider-managed attributes `last_modified`, `arn`, `id` and `etag`, are not drift.

Validate your workspace with `ctf challenge validate iac-security-05`.
