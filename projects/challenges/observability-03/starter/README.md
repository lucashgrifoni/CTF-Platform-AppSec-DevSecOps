# Alert on clustered sign-in failures

The security desk reviews local sign-in records. Edit `login-rule.json` so the desk receives an alert when one account records five failed sign-ins within 60 seconds (including both endpoints). Count failures even if other records occur between them. Ordinary traffic must stay quiet. The rule only produces an alert decision.

The fixture evaluator accepts an enabled switch, a positive integer threshold and a window in seconds. Choose the event filter (`failure` or `any`) and grouping (`account` or `all`). Each timeline starts with an empty history; timestamps are seconds in ascending order.

Validate your workspace with `ctf challenge validate observability-03`.
