# api-raw-entity-response-lab-v1

Minimal example of **excess data in the API**: the HTTP layer returns the **same object** the service uses internally (including metadata, administrative flags, internal hashes, etc.) instead of the explicit **view model**.

This module **does not** serialize or send a response; it only prepares the payload for lab discussion.

## Usage

- Supporting reading for the [`api-security-06`](../../challenges/api-security-06/) challenge.
- The expected fix is in this challenge's `starter/`.

## Files

- `src/rawEntityResponse.js` — intentionally weak pattern for lab discussion.
