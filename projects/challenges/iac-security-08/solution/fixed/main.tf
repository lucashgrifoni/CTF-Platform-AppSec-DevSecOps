terraform {
  backend "s3" {
    bucket       = "lab-terraform-state"
    key          = "orders/terraform.tfstate"
    region       = "us-east-1"
    encrypt      = true
    kms_key_id   = "alias/lab-terraform-state"
    use_lockfile = true
  }
}

resource "aws_db_instance" "orders" {
  identifier                  = "lab-orders"
  engine                      = "postgres"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  username                    = "lab_admin"
  manage_master_user_password = true
}
