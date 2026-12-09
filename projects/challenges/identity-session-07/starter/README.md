# A password policy that follows NIST

`checkPassword(password, user, breached)` in `passwordPolicy.cjs` accepts `Summer2026!` (it has a capital and a digit), rejects `correct horse battery staple`, and silently cuts every password to 16 characters, a leftover from an old database column.

Rewrite it following NIST SP 800-63B so that a new password:

- has at least 12 and at most 128 characters (counted as characters, after Unicode NFC normalization), and is never truncated;
- is not in the `breached` set (compare also in lower case);
- does not contain the username or the part of the email before `@` (when 3 or more characters);
- is not one character repeated;
- needs **no** particular mix of upper case, digits or symbols: spaces and accented letters are fine.

Return `{ ok: true }` or `{ ok: false, reason }`.

Validate your workspace with `ctf challenge validate identity-session-07`.
