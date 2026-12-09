# Least privilege for the CI deploy role

The pipeline's deploy role uses `ci-deploy-policy.json`. All the pipeline does is publish build artifacts to one bucket:

- list the bucket `arn:aws:s3:::lab-artifacts`;
- upload objects to it (`s3:PutObject`);
- download objects from it (`s3:GetObject`).

The current policy allows every action on every resource. Rewrite it so the role can do exactly what the pipeline needs and nothing else: no IAM changes, no other buckets, no deleting objects or the bucket, no changes to the bucket policy.

The lab evaluates the policy locally, like IAM does for an identity policy (explicit deny first, then allow). The account ID and bucket names are fictional.

Validate your workspace with `ctf challenge validate iac-security-04`.
