# An audit trail that sees everything

During an incident drill, the team asked CloudTrail who created an IAM user and who launched instances in `sa-east-1`. The trail in `main.tf` could answer neither.

Edit `main.tf` so the `aws_cloudtrail.main` trail:

- is recording;
- covers every region;
- records global service events such as IAM;
- enables log file integrity validation;
- encrypts log files with `aws_kms_key.audit`.

Keep the trail name and the `lab-audit-logs` bucket. The lab reads `main.tf` as text: no plan or AWS account is needed.

Validate your workspace with `ctf challenge validate iac-security-06`.
