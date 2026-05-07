# session-revoke-without-ownership-lab-v1

Example of **gare of the session insecure**: the operation of **revoke** accepts a identifier of the session target **without** validate that the session of the order (`caller`) is dona of that session or that the actor has papel administrative explicit. Combined with **enumeration or fuga of ids**, allows terminar sessions of terceiros.

## Usage

- Supporting reading for challenge [`identity-session-11`](../../challenges/identity-session-11/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakSessionRevoke.js` — intentionally weak pattern for lab discussion.
