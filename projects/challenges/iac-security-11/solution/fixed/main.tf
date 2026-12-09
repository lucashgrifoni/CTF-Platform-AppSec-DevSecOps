resource "aws_kms_key" "secrets" {
  description         = "Lab key for application secrets"
  enable_key_rotation = true
}

resource "aws_secretsmanager_secret" "payments_api" {
  name                    = "lab/payments/api-key"
  kms_key_id              = aws_kms_key.secrets.arn
  recovery_window_in_days = 7
}

resource "aws_secretsmanager_secret_rotation" "payments_api" {
  secret_id           = aws_secretsmanager_secret.payments_api.id
  rotation_lambda_arn = aws_lambda_function.rotate_payments_key.arn

  rotation_rules {
    automatically_after_days = 30
  }
}

resource "aws_secretsmanager_secret_policy" "payments_api" {
  secret_arn = aws_secretsmanager_secret.payments_api.arn
  policy     = file("${path.module}/secret-policy.json")
}
