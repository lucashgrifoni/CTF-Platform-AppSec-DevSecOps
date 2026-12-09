# The state file is a secret

`main.tf` creates the `orders` database. A review found three problems:

- the state is kept in a local `terraform.tfstate` on whichever laptop ran the last apply, unencrypted, and two people applying at once corrupted it;
- the database password is a variable default committed to Git;
- an output prints the password in every pipeline log.

Edit `main.tf` so that:

- state lives in the S3 backend (bucket `lab-terraform-state`, key `orders/terraform.tfstate`, region `us-east-1`), encrypted with the KMS alias `alias/lab-terraform-state`, with state locking;
- no password is committed or printed. Either let AWS manage the master password (`manage_master_user_password = true`), or take it from a `sensitive` variable without a default;
- the database keeps its identifier, engine and user.

The value `change-me-lab` is a fictional lab value. The lab reads `main.tf` as text.

Validate your workspace with `ctf challenge validate iac-security-08`.
