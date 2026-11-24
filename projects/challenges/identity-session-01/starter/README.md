# Scope the account session cookie

The account page uses a first-party session. The cookie should work on HTTPS under `/account` on the issuing host. Scripts, cross-site navigations and unrelated paths should have no access to it.

Edit `session.json`, the policy read by `cookie.cjs`. Keep issuing the supplied session value, including values containing spaces or punctuation. Limit its transport, browser visibility, site context and scope. The serializer returns a header string for local inspection.

Validate your workspace with `ctf challenge validate identity-session-01`.
