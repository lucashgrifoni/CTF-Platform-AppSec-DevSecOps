# Modern TLS on the customer portal

The customer portal sits behind an AWS Application Load Balancer, configured in `main.tf`. An external scan reported two problems:

- the HTTPS listener still accepts TLS 1.0 and TLS 1.1;
- port 80 serves the portal over plain HTTP.

Edit `main.tf` so the HTTPS listener only negotiates TLS 1.2 or newer, and port 80 sends every visitor to HTTPS with a permanent redirect. Browsers that use TLS 1.2 or TLS 1.3 must keep working, and the certificate and target group stay as they are.

The lab reads `main.tf` as text and knows the predefined AWS security policies: no plan or AWS account is needed.

Validate your workspace with `ctf challenge validate iac-security-10`.
