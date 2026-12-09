# Catch changes made outside Terraform

## Root cause

The comparison only looked at top-level scalar attributes of resources Terraform already knew. Security-relevant settings live in nested blocks and lists (ingress rules, versioning, tags), deleted resources were skipped, and resources created by hand were never listed.

## Fix and rationale

The reference compares recursively, treats lists of rules as sets, reports missing and unmanaged resources, and ignores attributes the provider changes on its own. Drift reports go to the team that owns the stack: the fix is to reconcile through code (revert or import), never to accept the console change silently. `terraform plan -refresh-only` gives the same signal in a real pipeline.

## Regression checks

The lab adds an SSH rule, disables versioning, deletes a bucket, creates an IAM user by hand and removes a tag (all reported), then checks a matching cloud and a reordered list with a new timestamp (nothing reported).
