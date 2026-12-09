# A login that only takes strings

The lab API's login (`login.cjs`) passes fields from the JSON body straight into a query on a NoSQL-style store (`db.cjs`, which supports operators such as `$ne`, `$gt`, `$regex`). Sending `{"username": "admin", "password": {"$ne": null}}`, or putting an operator in `passwordHash`, logs in as admin without a password.

Edit `login.cjs` so that:

- `username` and `password` must both be strings (anything else is refused), with sensible length limits;
- the query looks the user up by username only;
- the password is checked in the application by hashing it and comparing with the stored hash in constant time;
- extra fields in the body, such as `passwordHash` or `$where`, have no effect.

Do not edit `db.cjs`: it behaves like a real driver. The passphrases in the lab are fictional.

Validate your workspace with `ctf challenge validate api-security-05`.
