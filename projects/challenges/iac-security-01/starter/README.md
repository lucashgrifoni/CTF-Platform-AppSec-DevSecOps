# Block public access to the reports bucket

The finance team keeps quarterly reports in `lab-quarterly-reports`. A reviewer found that anyone on the internet can read them.

Edit `main.tf` so the bucket cannot become public, through an ACL or through a bucket policy:

- no public ACL on the bucket or on new uploads;
- a bucket policy that grants `Principal "*"` must be rejected;
- the bucket itself, and its name, stay as they are.

Everything is local: the lab reads `main.tf` as text. No Terraform plan or AWS account is needed.

Validate your workspace with `ctf challenge validate iac-security-01`.
