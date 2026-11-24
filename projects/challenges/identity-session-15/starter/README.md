# Migrating MD5 password hashes without locking users out

The sign-in service must change its credential format while some accounts still contain a 32-digit hexadecimal MD5 hash. Edit `passwords.cjs`. Keep both asynchronous functions and the in-memory user shape `{ passwordHash }`.

New accounts use Node's asynchronous scrypt with N=16384, r=8, p=1, a fresh 16-byte salt and a 32-byte derived key. Store `scrypt$16384$8$1$<saltHex>$<keyHex>` using lowercase hex. Never accept unsupported parameters from a record.

`hashPassword(password, saltBytes?)` returns the stored string. `verifyPassword(user, password, saltBytes?)` returns a boolean. When supplied, `saltBytes(size)` returns the salt Buffer for that call, allowing repeatable tests. The default must generate fresh cryptographic random bytes. On a successful legacy login update the user's record in place. A wrong password or a damaged record must leave storage untouched. Keep subsequent scrypt logins working.

Run `ctf challenge validate identity-session-15`.
