# Presigned download URL: lifetime and scope

The billing portal stores invoices in a simulated, in-memory object store. Each invoice lives at `invoices/<userId>/<file>`, for example `invoices/u-100/2026-11.pdf`. The portal calls `presignDownload(request, now)` from `presign.cjs` to give the signed-in user a temporary download link. There is no real cloud account, signing key or network call; the function only decides whether a link may be issued and what it allows.

Today the function issues a link for any key, allows any method and keeps the link valid for seven days. Edit `presign.cjs` so it follows these rules. `request` is `{ userId, key, method? }` and `now` is a timestamp in milliseconds.

- `userId` must match `/^u-\d+$/`.
- A user may presign only their own invoices: the key must start with `invoices/<userId>/`, followed by one non-empty file name.
- Refuse keys that contain `..`, a backslash, `//`, a leading `/`, or anything outside the user's prefix.
- Only `GET` is allowed. If `request.method` is given and is not exactly `GET`, refuse.
- The link must expire at most 15 minutes after `now`. Compute the expiry from the `now` argument, not from the clock.

A successful result is `{ ok: true, method: "GET", key, expiresAt }`, where `key` is the requested key and `expiresAt` is an ISO 8601 string. A refusal is `{ ok: false, reason }` with a non-empty reason and no `key` or `expiresAt`.

Do not use a filesystem, shell, subprocess, network service or real signing key.

Run `ctf challenge validate cloud-security-04`.
