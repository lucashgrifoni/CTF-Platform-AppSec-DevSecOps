# Lab-only: intentionally weak — open ingress for educational comparison with iac-security-02 starter/main.tf

resource "aws_security_group" "app_sg" {
  name        = "app-sg-lab-weak"
  description = "Educational security group (open ingress)"

  ingress {
    description = "Inseguro (educacional): aberto para o mundo"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
