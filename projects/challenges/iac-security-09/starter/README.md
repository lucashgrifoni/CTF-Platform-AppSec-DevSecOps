# A policy gate in front of terraform apply

The pipeline runs `terraform plan`, converts it to JSON and calls `evaluate(plan)` from `policy.cjs`. Any violation blocks the apply. Today the gate has one rule, and it only knows `public-read`.

Edit `policy.cjs` so it returns `{ rule, address }` for every resource that will be created or updated with:

- `s3-public-acl`: an `aws_s3_bucket_acl` whose `acl` is `public-read`, `public-read-write` or `authenticated-read`;
- `ebs-unencrypted`: an `aws_ebs_volume` that is not `encrypted: true`;
- `sg-admin-from-internet`: an `aws_security_group` ingress rule open to `0.0.0.0/0` or `::/0` that covers port 22 or 3389;
- `iam-wildcard`: an `aws_iam_policy`, `aws_iam_role_policy` or `aws_iam_user_policy` with an `Allow` whose action is `*`, a service wildcard such as `iam:*`, or that uses `NotAction`.

Each entry of `plan.resource_changes` has `address`, `type` and `change.actions` / `change.after`. Deletions and compliant resources produce no violation.

Validate your workspace with `ctf challenge validate iac-security-09`.
