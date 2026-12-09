terraform {
  # Insecure (educational): state on the laptop that ran the last apply.
  backend "local" {
    path = "terraform.tfstate"
  }
}

variable "db_password" {
  type    = string
  default = "change-me-lab"
}

resource "aws_db_instance" "orders" {
  identifier        = "lab-orders"
  engine            = "postgres"
  instance_class    = "db.t4g.micro"
  allocated_storage = 20
  username          = "lab_admin"
  password          = var.db_password
}

output "db_password" {
  value = var.db_password
}
