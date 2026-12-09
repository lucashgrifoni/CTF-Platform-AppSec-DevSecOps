# Encrypt the order data at rest

## Root cause

`storage_encrypted = false` on the database and `encrypted = false` on the volume leave the bytes on disk readable to anyone who obtains a snapshot or attaches the volume elsewhere. The bucket had no default encryption rule tied to the company key, so the policy was not enforced for new objects.

## Fix and rationale

The reference sets `storage_encrypted = true` and `encrypted = true`, points both at `aws_kms_key.data.arn`, and adds an `aws_s3_bucket_server_side_encryption_configuration` with `aws:kms` and the same key. A customer-managed key with rotation lets the team control and audit who may decrypt: access to a snapshot is no longer access to the data.

## Regression checks

The lab checks a copied database snapshot, a detached volume and a new invoice object, confirms the key keeps rotation, and checks that the three workloads keep their engine, size and name. Note that encryption of an existing RDS instance cannot be switched on in place: a real migration restores an encrypted copy from a snapshot. A policy-as-code rule should fail any plan with an unencrypted storage resource.
