# Role trust policy open to any principal

The deploy role carried a trust policy whose principal was `{"AWS": "*"}`. A trust policy answers who may assume the role, and a wildcard there means any authenticated identity in any account can call AssumeRole and receive the role's credentials. The role's own permissions were never the problem: whoever assumes the role gets all of them.

The reference names a single principal, `arn:aws:iam::111122223333:role/lab-ci-runner`, with the `sts:AssumeRole` action and nothing else. It avoids the account root form (`...:root`, or the bare account ID `111122223333`), which hands the decision to the account's IAM policies, so any identity there granted `sts:AssumeRole`, including through a broad admin policy, could assume the role. It also avoids NotPrincipal, which inverts the match and is easy to get wrong, and extra service or federated principals.

The lab evaluates the policy with a small evaluator: another account, another role in the same account and an anonymous caller are refused, the policy names no principal other than the runner and no action other than `sts:AssumeRole`, and the CI runner can still assume the role. Residual risk: anyone who controls the runner role can still assume the deploy role, so the runner itself needs the same scrutiny.
