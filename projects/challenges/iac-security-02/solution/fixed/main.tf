resource "aws_security_group" "app_sg" {
  name        = "app-sg"
  description = "Educational security group"

  ingress {
    description = "SSH from the lab management subnet"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/24"]
  }
}
