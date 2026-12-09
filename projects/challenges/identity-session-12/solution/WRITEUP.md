# SSO claims map to the right account and role

## Root cause

The mapping trusted claims loosely: a domain suffix instead of the exact domain, unverified email, no issuer or audience check, substring matching on group names and email as the account key. Each one lets an attacker (another tenant, a self-service group, a reused email) sign in as someone else or become admin.

## Fix and rationale

The reference checks the issuer and audience, requires a verified email at the exact domain, keys accounts on issuer plus `sub` (the stable identifier OIDC defines for this purpose), and maps only exact group names managed by the identity team. Group-to-role mappings belong in configuration reviewed like code.

## Regression checks

The lab tries a look-alike domain, unverified email, another issuer and audience, group names that contain "admin", and a changed email (all handled safely), then a normal employee and the admin group.
