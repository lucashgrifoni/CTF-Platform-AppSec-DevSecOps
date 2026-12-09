# An audit log that shows tampering

The lab bank writes its audit log with `auditLog.cjs`. After an incident, the team suspected that someone with database access had edited and deleted entries, and the log could neither confirm nor rule it out: `verify()` only checks that each entry looks well formed.

Edit `auditLog.cjs` so that:

- each entry stores a hash that covers its own content and the previous entry's hash (start from a fixed genesis value);
- `append()` returns a checkpoint `{ seq, head, mac }`, where `mac` is an HMAC with `key` over the sequence number and head hash. The checkpoint is sent to a separate system the database admins cannot write to;
- `verify(entries, checkpoint, key)` returns `true` only if the chain is intact, the sequence numbers run 1, 2, 3…, the last entry matches the checkpoint, and the checkpoint's MAC is valid.

Then edits, deletions, reordering and truncation are all detected. The lab uses a fixed test key.

Validate your workspace with `ctf challenge validate observability-06`.
