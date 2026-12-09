# An audit trail that sees everything

## Root cause

The trail was stopped, single-region and excluded global services, so activity in other regions and every IAM change went unrecorded. Without log file validation, an attacker who reached the bucket could edit or delete files and nobody could prove it.

## Fix and rationale

The reference turns logging on, makes the trail multi-region, includes global service events, enables log file validation (CloudTrail writes signed digest files) and encrypts with a customer-managed key. The bucket itself should also deny deletes, use Object Lock or a separate log archive account, and have an alarm on `StopLogging` and `DeleteTrail`.

## Regression checks

The lab checks recording, regions, global events, file validation, the KMS key, and that the trail keeps its name and bucket.
