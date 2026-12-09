# Return only what the caller may see

## Root cause

The endpoint returned the whole database row and relied on the front end to display only some fields. Anyone calling the API directly saw everything, including secrets that allow account takeover (MFA secret, reset token) and data that should never leave the back office (OWASP API3:2023, broken object property level authorization).

## Fix and rationale

The reference builds the response from an allowlist chosen by audience: public, the user themself, or an admin. Secrets are in no list, so they cannot leak, and new columns stay private until someone adds them deliberately. Denylists fail the other way: every new sensitive column leaks until someone remembers to add it.

## Regression checks

The lab serializes the same user for another user, the user, an admin and an anonymous caller, checks that secrets and internal fields never appear, and that each audience still gets its fields.
