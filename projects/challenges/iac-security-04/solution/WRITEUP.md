# Least privilege for the CI deploy role

## Root cause

`"Action": "*"` with `"Resource": "*"` grants every API in the account. Anyone who can run a pipeline job, or who steals its short-lived credentials, can create IAM users, read other teams' data and delete the artifact bucket.

## Fix and rationale

The reference allows `s3:ListBucket` on the bucket ARN and `s3:GetObject` plus `s3:PutObject` on `arn:aws:s3:::lab-artifacts/*`. List applies to the bucket and object actions apply to object ARNs, so they need two statements. Narrowing to `s3:*` would still allow deleting objects, the bucket and its policy.

## Regression checks

The lab evaluates IAM user creation, another bucket, deleting the bucket and objects, and rewriting the bucket policy (all denied), and the three pipeline calls (all allowed). In a real account, IAM Access Analyzer can generate a policy from CloudTrail activity, and a policy-as-code rule should fail any policy with `"Action": "*"` or `NotAction` on an `Allow`.
