resource "aws_iam_role" "breakglass" {
  name                 = "lab-breakglass"
  assume_role_policy   = file("${path.module}/breakglass-trust.json")
  max_session_duration = 43200
}

resource "aws_iam_role_policy_attachment" "breakglass_admin" {
  role       = aws_iam_role.breakglass.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}
