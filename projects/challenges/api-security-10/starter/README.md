# Access logs without credentials or customer data

After each request the lab API logs `accessLogEntry(req, res, ms)` from `accessLog.cjs`. It copies everything: all headers, the query string, the request body and the response body. The log platform now holds passwords, session cookies, card numbers and customer addresses, and one 1 MB upload filled a disk.

Edit `accessLog.cjs` so the entry:

- keeps `method`, `path`, `status`, `ms`;
- keeps only the headers `user-agent`, `content-type`, `content-length` and `x-request-id`;
- keeps the query with values of `token`, `access_token`, `api_key`, `key`, `password`, `code`, `signature` and `sig` replaced by `[REDACTED]`;
- omits the request body on `/api/login`, `/api/users/:id/password`, `/api/payments...` and `/api/tokens...`, and truncates other bodies to 1 KB;
- never includes the response body.

Validate your workspace with `ctf challenge validate api-security-10`.
