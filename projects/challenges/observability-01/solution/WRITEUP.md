# Keep secrets out of the logs

## Root cause

`formatLog()` serialized the whole event. Request bodies, headers and error messages routinely carry passwords, tokens and card numbers, so every one of them was copied to the log platform, its backups and every tool that reads it.

## Fix and rationale

The reference walks the event recursively and replaces the value of any key that names a credential or card field, at any depth. It then masks credentials that appear inside text: `Bearer`/`Basic` values, sensitive query parameters and digit runs shaped like a card number. Useful fields keep their values and the line stays JSON. Redacting at the logger is a safety net. The stronger control is not passing raw bodies and headers to the logger at all, and logging only an allowlist of fields.

## Regression checks

The lab logs a password, an authorization header, a card number in a message, a token in a URL and a nested refresh token, and checks that none of the values appear. It also checks that ordinary fields and text survive as valid JSON.
