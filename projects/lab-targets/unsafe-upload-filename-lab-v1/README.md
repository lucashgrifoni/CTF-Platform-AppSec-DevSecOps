# unsafe-upload-filename-lab-v1

Minimal example of **insecure upload**: the storage target embeds the **filename** sent by the client **without** path normalization, **without** an extension allowlist and **without** real type validation (magic bytes).

This code **does not** write to disk; it only returns the planned path for discussion.

## Usage

- Supporting reading for the challenge [`web-monolith-06`](../../challenges/web-monolith-06/).
- The expected fix is in this challenge's `starter/`.

## Files

- `src/unsafeUploadPath.js` — intentionally weak pattern for lab discussion.
