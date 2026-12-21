# Role trust policy open to any principal

The fictional account `111122223333` has a deploy role, `lab-deploy-role`, with broad deployment permissions. Only the pipeline's runner role, `arn:aws:iam::111122223333:role/lab-ci-runner`, needs to assume it. The current `trust-policy.json` was copied from a quick-start guide.

Edit `trust-policy.json` so that only the CI runner role can call `sts:AssumeRole` on the deploy role, and nothing else. Callers from other accounts, other roles and users in the same account and anonymous callers must be refused. Name the runner's role ARN directly: no wildcard principal, no account root or bare account ID, no service or federated principal, no NotPrincipal, and no action other than `sts:AssumeRole`.

The lab evaluates the policy with an in-memory evaluator: an explicit Deny wins, then any matching Allow grants. The request context carries the keys a real call would carry (`aws:PrincipalArn`, `aws:PrincipalAccount`, `aws:SecureTransport`). Condition operators the simulator does not model count as holding in an Allow. Nothing here talks to a real cloud account.

Run `ctf challenge validate cloud-security-02`.
