# Merge fields, not prototypes

## Root cause

`JSON.parse` turns `"__proto__"` into an ordinary own key of the parsed body. The recursive `merge` then reads `target["__proto__"]`, which is `Object.prototype`, and copies the attacker's fields onto it. From that moment every plain object in the process inherits them. `canReadAuditLog` reads `user.permissions.auditLog`; a regular account has no such field of its own, so the lookup walks up to the polluted prototype and finds `true`. One preferences update granted the audit permission to every account until the process restarts. This is prototype pollution (CWE-1321).

## Fix and rationale

The reference fix closes both halves:

- the merge skips `__proto__`, `constructor` and `prototype`, and only descends into a key the target owns (`Object.hasOwn`), so a body can change fields of the preferences object and nothing else;
- the permission check requires `auditLog` to be an own property of the account's permissions, so an inherited value never counts, even if some other code pollutes a prototype later.

Other sound options: build nested objects with `Object.create(null)`, validate the body against a schema with an allowlist of preference fields, or use `structuredClone`/a vetted merge library configured to reject prototype keys. `Object.freeze(Object.prototype)` at startup is a useful extra layer, not a substitute.

## Keeping it fixed

- Keep regression cases for `__proto__`, `constructor.prototype` and nested prototype keys, plus the legitimate nested update so a fix that ignores the body fails.
- Validate request bodies with a schema that rejects unknown keys.
- Read authorization data with own-property checks, never through plain property access on objects built from input.
