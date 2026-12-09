# Logout means logged out

`sessions.cjs` issues an access token and a refresh token at login, and `refresh(token)` exchanges a refresh token for a new pair. A user who clicked "log out" on a shared computer found the next person still in their account: logout does nothing, and every refresh token ever issued keeps working forever.

Edit `sessions.cjs` so that:

- a refresh token works once: after `refresh()` it is spent, and the old access token of that session stops being active;
- presenting a **spent** refresh token again means it was stolen: revoke the whole session (every token issued from that login);
- `logout(refresh)` revokes the whole session, whichever of its refresh tokens is used;
- normal rotation keeps the user signed in, and other devices' sessions are not affected.

Validate your workspace with `ctf challenge validate identity-session-04`.
