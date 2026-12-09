# The state file is a secret

## Root cause

Terraform state stores every attribute of every resource in clear text, including passwords. Keeping it on laptops spread copies of the database password, a committed default put it in Git history, and the output printed it in CI logs. Without locking, concurrent applies corrupted the state.

## Fix and rationale

The reference moves state to S3 with `encrypt = true`, a KMS key and native locking (`use_lockfile`, Terraform 1.10 and later; older versions use a DynamoDB table). It removes the password entirely with `manage_master_user_password = true`, so RDS generates it and stores it in Secrets Manager and it never reaches code or state. The state bucket should also be private, versioned and readable only by the pipeline role. The leaked `change-me-lab` value would have to be rotated in a real incident.

## Regression checks

The lab checks the backend type, encryption and locking, variable defaults, outputs, how the password is managed, and that the database keeps its identity.
