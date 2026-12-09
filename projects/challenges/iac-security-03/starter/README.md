# Encrypt the order data at rest

The company policy says customer data is encrypted at rest with the customer-managed key `aws_kms_key.data`. `main.tf` declares three places that hold that data, and none of them follows the policy:

- the `orders` PostgreSQL database;
- the `exports` EBS volume;
- the `invoices` S3 bucket, which has no default encryption.

Edit `main.tf` so all three are encrypted with `aws_kms_key.data`. Keep the key's rotation on, and keep every resource with its current engine, size and name.

The lab reads `main.tf` as text: no Terraform plan or AWS account is needed.

Validate your workspace with `ctf challenge validate iac-security-03`.
