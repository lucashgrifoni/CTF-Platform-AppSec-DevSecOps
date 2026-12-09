# Breakglass access is narrow, short and loud

`lab-breakglass` is the role the team uses when SSO is down: it has `AdministratorAccess` on purpose. But its trust policy (`breakglass-trust.json`) lets **any** AWS principal assume it, sessions last 12 hours, and nobody is told when it is used.

Edit `main.tf` and `breakglass-trust.json` so that:

- only `arn:aws:iam::111122223333:user/breakglass-ana` and `arn:aws:iam::111122223333:user/breakglass-bia` can assume the role, and only with MFA used in the last 15 minutes (`aws:MultiFactorAuthAge` below 900 seconds);
- a session lasts at most one hour;
- an EventBridge rule (`aws_cloudwatch_event_rule`) matches `AssumeRole` calls on the role and targets `aws_sns_topic.security_pager` (declared elsewhere) through an `aws_cloudwatch_event_target`.

The role keeps its name and its administrator policy. Account IDs are fictional, and the lab evaluates the trust policy locally.

Validate your workspace with `ctf challenge validate iac-security-12`.
