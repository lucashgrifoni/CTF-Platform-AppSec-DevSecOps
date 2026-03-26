resource "aws_security_group" "app_sg" {
  name        = "app-sg"
  description = "Educational security group"

  ingress {
    description = "Inseguro (educacional): aberto para o mundo"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

