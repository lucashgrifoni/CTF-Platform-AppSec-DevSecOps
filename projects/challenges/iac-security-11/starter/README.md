# The payments API key rotates and stays scoped

`main.tf` stores the payment provider's API key in Secrets Manager. The key has never changed since 2023, anyone in the account with `secretsmanager:GetSecretValue` can read it, and a mistaken delete would remove it instantly.

Edit `main.tf` and `secret-policy.json` so that:

- the secret rotates automatically at least every 30 days, using the rotation function `aws_lambda_function.rotate_payments_key` (declared elsewhere);
- it is encrypted with `aws_kms_key.secrets`;
- a deleted secret can be recovered for at least 7 days;
- a resource policy (attach `secret-policy.json` with `aws_secretsmanager_secret_policy`) denies `GetSecretValue` to every principal except `arn:aws:iam::111122223333:role/lab-payments-service` and its rotation role `arn:aws:iam::111122223333:role/lab-payments-rotation`.

Keep the secret's name. The account ID is fictional, and the lab reads the files as text.

Validate your workspace with `ctf challenge validate iac-security-11`.
