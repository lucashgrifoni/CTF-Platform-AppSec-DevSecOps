# Every route through the gateway follows the policy

All lab APIs are published through a gateway configured in `gateway.json`. Each route has `path`, `methods`, `auth` (`none`, `jwt` or `api-key`), an optional `requiredScope`, `rateLimitPerMinute`, `maxBodyKb` and an `upstream`. The platform policy says:

- every route except `/health` requires authentication; `/admin/*` requires a JWT with `requiredScope: "admin"`;
- methods are listed explicitly from `GET`, `POST`, `PUT`, `PATCH`, `DELETE` (no `*`, no `TRACE`);
- every route has a rate limit and a body limit (at most 10 MB, i.e. 10240 KB, for uploads);
- every upstream uses HTTPS.

Fix `gateway.json` so every route complies. `/health` stays public, and `/orders/*` keeps its methods, auth and upstream.

Validate your workspace with `ctf challenge validate api-security-12`.
