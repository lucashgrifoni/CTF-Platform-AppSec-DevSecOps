# A password policy that follows NIST

## Root cause

Composition rules push people toward predictable patterns (`Summer2026!`), which are exactly what attackers try first and what breach lists contain. A short minimum allowed weak passwords, and truncating at 16 characters made long passphrases weaker than users believed.

## Fix and rationale

The reference follows NIST SP 800-63B section 3.1.1: a 12-character minimum, a generous maximum without truncation, a check against known-breached passwords, a check against the user's own identifiers, and no composition rules. Login attempts are protected separately with rate limiting and lockout per account. In production the breach check uses a large corpus (for example the k-anonymity range API of Have I Been Pwned), and passwords are stored with Argon2id.

## Regression checks

The lab tries breached passwords, a short one, the user's name and email, truncation and repetition (all refused), then a passphrase, a long random password and one with accents and spaces (all accepted).
