# Block public access to the reports bucket

## Root cause

The bucket carried a `public-read` ACL, and every S3 Block Public Access setting was `false`. Either path alone exposes the reports: the ACL grants anonymous reads today, and a later bucket policy with `Principal "*"` would be accepted.

## Fix and rationale

The reference turns on all four settings (`block_public_acls`, `ignore_public_acls`, `block_public_policy`, `restrict_public_buckets`), removes the public ACL and sets object ownership to `BucketOwnerEnforced`, which disables ACLs entirely. Access is then granted only through IAM and bucket policies that are not public.

## Regression checks

The lab checks an anonymous read, a new upload with a public ACL, a public bucket policy and access through an existing public policy, and confirms the bucket keeps its name. In a real pipeline, a policy-as-code rule (for example in an IaC scanner) should fail any plan that sets one of the four flags to `false`, and the account-level Block Public Access should be on too.
