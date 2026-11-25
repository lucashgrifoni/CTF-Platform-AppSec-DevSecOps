# Migrating MD5 password hashes without locking users out

The old writer produced the same fast MD5 digest for every account sharing a password. Replacing both functions at once would prevent existing users from authenticating.

The new writer generates a salt for each record and stores the supported scrypt parameters, salt and key together. The verifier parses only the known format. For a legacy record it first verifies the supplied password against MD5. A match lets it derive a new record from the password and replace the old one. Failed checks do not change storage. No plaintext is retained.

The lab injects reproducible salts and independently derives the expected key. Keep regressions for failed logins in both formats, different salts for equal passwords and the second login after migration. The parameters are fixed for this exercise.
