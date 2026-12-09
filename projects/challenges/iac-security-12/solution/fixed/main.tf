resource "aws_iam_role" "breakglass" {
  name                 = "lab-breakglass"
  assume_role_policy   = file("${path.module}/breakglass-trust.json")
  max_session_duration = 3600
}

resource "aws_iam_role_policy_attachment" "breakglass_admin" {
  role       = aws_iam_role.breakglass.name
  policy_arn = "arn:aws:iam::aws:policy/AdministratorAccess"
}

resource "aws_cloudwatch_event_rule" "breakglass_used" {
  name        = "lab-breakglass-used"
  description = "Page security whenever the breakglass role is assumed"
  event_pattern = jsonencode({
    source      = ["aws.sts"]
    "detail-type" = ["AWS API Call via CloudTrail"]
    detail = {
      eventName         = ["AssumeRole"]
      requestParameters = { roleArn = ["arn:aws:iam::111122223333:role/lab-breakglass"] }
    }
  })
}

resource "aws_cloudwatch_event_target" "breakglass_page" {
  rule = aws_cloudwatch_event_rule.breakglass_used.name
  arn  = aws_sns_topic.security_pager.arn
}
