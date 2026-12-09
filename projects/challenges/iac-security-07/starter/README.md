# The database stays private

The `orders` PostgreSQL database in `main.tf` is reachable from the internet: it has a public endpoint, its security group accepts port 5432 from anywhere, and its subnets hand out public IP addresses. Internet scanners found it within hours.

Edit `main.tf` so that:

- the database has no public endpoint;
- port 5432 is reachable only from the application tier's security group, `aws_security_group.app` (declared elsewhere in the stack), not from any address range;
- the two data subnets do not assign public IPs.

Keep the database, its engine, its subnet group and its subnets. The lab reads `main.tf` as text.

Validate your workspace with `ctf challenge validate iac-security-07`.
