# The payments API key rotates and stays scoped

## Root cause

A secret that never rotates stays valid for as long as any copy of it exists (old laptops, logs, former employees). The default encryption key and the absence of a resource policy meant any role with broad Secrets Manager rights could read it, and `recovery_window_in_days = 0` made deletion permanent.

## Fix and rationale

The reference adds `aws_secretsmanager_secret_rotation` with a 30-day schedule, encrypts with the application KMS key, keeps a 7-day recovery window and attaches a resource policy that denies `GetSecretValue` to every principal except the service and its rotation role. The explicit Deny holds even if someone later grants a broad IAM policy. The rotation function must update the provider's key and the secret together.

## Regression checks

The lab checks the rotation schedule, the KMS key, the recovery window, that another role is denied and that the payments service is not.
