resource "aws_s3_bucket" "audit" {
  bucket = "lab-audit-logs"
}

resource "aws_kms_key" "audit" {
  description         = "Lab key for audit logs"
  enable_key_rotation = true
}

# Insecure (educational): one region, no global events, no integrity validation.
resource "aws_cloudtrail" "main" {
  name                          = "lab-trail"
  s3_bucket_name                = aws_s3_bucket.audit.id
  enable_logging                = false
  is_multi_region_trail         = false
  include_global_service_events = false
  enable_log_file_validation    = false
}
