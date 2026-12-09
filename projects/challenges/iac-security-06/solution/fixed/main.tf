resource "aws_s3_bucket" "audit" {
  bucket = "lab-audit-logs"
}

resource "aws_kms_key" "audit" {
  description         = "Lab key for audit logs"
  enable_key_rotation = true
}

resource "aws_cloudtrail" "main" {
  name                          = "lab-trail"
  s3_bucket_name                = aws_s3_bucket.audit.id
  enable_logging                = true
  is_multi_region_trail         = true
  include_global_service_events = true
  enable_log_file_validation    = true
  kms_key_id                    = aws_kms_key.audit.arn
}
