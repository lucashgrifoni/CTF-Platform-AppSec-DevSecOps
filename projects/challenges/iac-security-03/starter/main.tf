resource "aws_kms_key" "data" {
  description         = "Lab key for customer data"
  enable_key_rotation = true
}

resource "aws_db_instance" "orders" {
  identifier          = "lab-orders"
  engine              = "postgres"
  instance_class      = "db.t4g.micro"
  allocated_storage   = 20
  username                    = "lab_admin"
  manage_master_user_password = true
  skip_final_snapshot = true
  storage_encrypted   = false
}

resource "aws_ebs_volume" "exports" {
  availability_zone = "us-east-1a"
  size              = 50
  encrypted         = false
}

resource "aws_s3_bucket" "invoices" {
  bucket = "lab-invoice-archive"
}
