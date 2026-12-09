# An audit log that shows tampering

## Root cause

The log was a plain list: anyone who could write to its storage could change, remove or reorder entries, and verification only checked the format. An attacker with database access could erase their own actions, and the organization could not prove the log was complete.

## Fix and rationale

The reference links every entry to the previous one with SHA-256, so changing or removing an entry breaks every hash after it. A hash chain alone cannot detect truncation of the tail, so `append()` also returns an HMAC-signed checkpoint with the sequence number and head hash, meant for a separate system (another account, a WORM bucket, a transparency log). Verification recomputes the chain and checks it ends exactly at a genuine checkpoint. This is tamper-evident, not tamper-proof: it proves something changed, and backups or write-once storage are what keep the original.

## Regression checks

The lab edits, deletes, reorders and truncates entries and forges a checkpoint without the key (all rejected), then verifies an untouched log.
