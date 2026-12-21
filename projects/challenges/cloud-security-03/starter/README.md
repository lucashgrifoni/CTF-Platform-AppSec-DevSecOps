# Cross-account role without an external ID

A fictional log vendor (account `444455556666`) collects audit logs from many customers by assuming a role in each customer account. Its collector role is `arn:aws:iam::444455556666:role/log-collector`. For this account the vendor issued the external ID `lab-ext-7f3a9c41`, which it sends on every AssumeRole call.

Edit `trust-policy.json` so that only the collector role can assume the role, and only when the request carries the context key `sts:ExternalId` equal to `lab-ext-7f3a9c41`, compared exactly. Other vendor roles and users, the vendor's account root, other customers' external IDs and calls with no external ID must be refused. Name the collector's role ARN directly: no wildcard, account root, bare account ID or NotPrincipal.

The lab evaluates the policy in memory: an explicit Deny wins, then any matching Allow grants. The request context always carries `aws:PrincipalArn`, `aws:PrincipalAccount` and `aws:SecureTransport`, plus `sts:ExternalId` when the vendor sends one. Condition keys are case-insensitive, `*` and `?` work as in StringLike, a missing key never matches a positive operator, and an operator the simulator does not model counts as holding in an Allow.

Run `ctf challenge validate cloud-security-03`.
