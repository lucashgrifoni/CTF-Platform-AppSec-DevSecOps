# A policy gate in front of terraform apply

## Root cause

The gate had a single exact-match rule, so every other misconfiguration (other public ACLs, unencrypted volumes, SSH open to the world, admin IAM policies) reached production through a green pipeline.

## Fix and rationale

The reference walks `resource_changes`, keeps creates and updates, and applies four rules on the `after` values. Port checks use the rule's range, IPv6 is covered, and IAM policy documents are parsed from their JSON string (an unreadable document is treated as the worst case). Deletions are ignored because they remove risk. Tools such as OPA/Conftest, Checkov or tfsec do the same with larger rule sets. The point is that the check runs on the plan, before anything exists.

## Regression checks

The lab feeds plans with each violation (including a port range, IPv6, a service wildcard and an update) and expects the right rule and address, then a compliant plan and a deletion that must produce nothing.
