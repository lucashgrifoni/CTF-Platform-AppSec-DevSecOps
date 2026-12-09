# Denied access is a security signal

## Root cause

The guard wrote denials as free text containing `JSON.stringify(user)`, so every session token of a denied user was copied into the SIEM, where many people and integrations can read it. The text could not be queried by user or document, and no alert fired when one account probed document after document. The ACL lookup also followed inherited properties such as `__proto__`.

## Fix and rationale

The reference emits a structured `authz_denied` event with identifiers only. It keeps a sliding 60-second window of denial times per user and emits a single `authz_denied_burst` when the fifth arrives, resetting once the window empties. One alert per burst keeps the signal useful instead of drowning the on-call. ACL lookups use `Object.hasOwn`. In production the window would live in the SIEM rule, but emitting clean, structured events is what makes that rule possible.

## Regression checks

The lab checks the fields of a denial, that the session token never appears, one alert for 5 and for 50 fast denials, prototype names in the ACL, quiet allowed reads, slow denials without alerts and separate counting per user.
