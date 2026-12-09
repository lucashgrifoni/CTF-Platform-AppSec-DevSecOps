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
  storage_encrypted   = true
  kms_key_id          = aws_kms_key.data.arn
}

resource "aws_ebs_volume" "exports" {
  availability_zone = "us-east-1a"
  size              = 50
  encrypted         = true
  kms_key_id        = aws_kms_key.data.arn
}

resource "aws_s3_bucket" "invoices" {
  bucket = "lab-invoice-archive"
}

resource "aws_s3_bucket_server_side_encryption_configuration" "invoices" {
  bucket = aws_s3_bucket.invoices.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.data.arn
    }
    bucket_key_enabled = true
  }
}
