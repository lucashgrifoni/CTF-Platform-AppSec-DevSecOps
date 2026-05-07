resource "aws_security_group" "app_sg" {
  name        = "app-sg"
  description = "Educational security group"

  ingress {
    description = "Insecure (educational): open to the world"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

