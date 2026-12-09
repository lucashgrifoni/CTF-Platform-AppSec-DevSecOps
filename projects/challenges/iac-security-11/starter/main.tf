resource "aws_kms_key" "secrets" {
  description         = "Lab key for application secrets"
  enable_key_rotation = true
}

# Insecure (educational): never rotated, deleted instantly, encrypted with the default key.
resource "aws_secretsmanager_secret" "payments_api" {
  name                    = "lab/payments/api-key"
  recovery_window_in_days = 0
}
