# Every function states who may use it

## Root cause

`handleRequest` checks that the caller is a known account and then runs whichever route matches. The admin functions (list accounts, export the audit trail, remove an account) live under `/admin/`, but nothing compares the caller's role with what the function needs. Authentication was treated as authorization, so any signed-in account reaches every admin function. This is broken function-level authorization (OWASP API Security Top 10, API5).

Hiding the routes would not help: the paths are in the client, in logs and in the code, and anyone who learns one can call it.

## Fix and rationale

The reference fix turns the router into a table where every route names the role it requires, and the dispatcher checks that role before running the handler:

- a regular account keeps `/me`;
- only `admin` reaches the `/admin/` functions, with 403 for everyone else;
- a request that matches no declared route gets 404, so a function added without a role is never reachable by accident;
- an unknown caller still gets 401 before any route runs.

Putting the check in one dispatcher, instead of inside each handler, means a new admin route cannot forget it.

## Keeping it fixed

- Keep a regression test that calls every admin function as a regular account and expects 403, plus the admin and own-profile cases so a fix that blocks everyone fails.
- Review new routes for an explicit role, and fail the build when a route has none.
- Log 403 responses on admin paths; repeated ones from the same account are worth a look.
