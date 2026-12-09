# Return only what the caller may see

`GET /api/users/:id` in the lab API returns `serializeUser(user, viewer)` from `serializer.cjs`, which copies the whole database row. The web app only shows the name and avatar, so nobody noticed that the response also carries the password hash, the MFA secret, a reset token, internal notes and billing IDs.

Edit `serializer.cjs` so that:

- anyone, including an anonymous caller (`viewer` is `null`), sees `id`, `displayName`, `avatarUrl`;
- the user themself also sees `email`, `createdAt`, `plan`, `mfaEnabled`;
- an admin also sees `role`, `status`, `lastLoginAt`;
- nobody ever receives `passwordHash`, `mfaSecret`, `resetToken`, `internalNotes`, `stripeCustomerId` or `lastLoginIp`.

Use allowlists, so a column added later is private by default. Values in the lab are fictional.

Validate your workspace with `ctf challenge validate api-security-06`.
