# Serverless function: secret in configuration and a shared role

`orders-fn` is a fictional serverless function in account `111122223333`. `function.json` holds its configuration and `role-policy.json` the identity policy of the role it runs as. Nothing here talks to a real cloud account; the lab reads the two files and evaluates them in memory.

Today the function keeps its database password in the environment variable `DB_PASSWORD` (the value `REPLACE_ME` stands in for the pasted password) and runs as `arn:aws:iam::111122223333:role/lab-shared-lambda-role`, which nine other functions share.

Change the two files so that:

- The environment holds exactly `TABLE_NAME` (`orders`), `LOG_LEVEL` (`info`) and `DB_PASSWORD_SECRET_ARN`, whose value is `arn:aws:secretsmanager:us-east-1:111122223333:secret:lab/orders-db`. The function reads the password from that secret at runtime. Secret ARNs in this lab have no random suffix. No variable named like a password, token, key, secret or credential may hold anything else, and the old value must be gone from the file. Do not add top-level fields, and keep `name`, `runtime` (`nodejs22.x`) and `handler` (`index.handler`) as they are.
- `role` is the function's own role, `arn:aws:iam::111122223333:role/orders-fn-role`.
- `role-policy.json` becomes that role's policy. Its Allow statements grant only `secretsmanager:GetSecretValue` on the secret ARN above and only `dynamodb:GetItem`, `dynamodb:PutItem` and `dynamodb:Query` on `arn:aws:dynamodb:us-east-1:111122223333:table/orders`. Name the actions and ARNs exactly, with no `*` or `?` and no NotAction or NotResource.

The lab's evaluator works like this: an explicit Deny wins, then any matching Allow grants. Actions match case-insensitively and resources case-sensitively; `*` and `?` work as wildcards in both. The request context holds `aws:PrincipalArn`, `aws:PrincipalAccount` and `aws:SecureTransport`. It understands StringEquals, StringEqualsIgnoreCase, StringLike, ArnEquals, ArnLike and Bool, their Not and IfExists forms. Any other condition operator is treated as holding in an Allow and as not holding in a Deny.

Run `ctf challenge validate cloud-security-07`.
