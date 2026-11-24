# Renew the session at sign-in

The starter carries the guest identifier into the signed-in record and leaves the retirement field empty. The privilege change therefore has no corresponding session change.

The fix requires accepted credentials and a distinct, nonempty issuer reservation. It pairs the new identifier with the exact guest identifier to retire. A first sign-in has nothing to retire. When renewal fails, the record grants no session.

Keep tests for refused credentials, unavailable reservations, and sign-ins with and without guest state. This exercise checks the record. A real store would also have to consume the reservation and retire the old session atomically.
