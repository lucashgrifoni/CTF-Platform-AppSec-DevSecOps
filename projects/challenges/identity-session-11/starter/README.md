# Users control their own sessions, and only theirs

The lab app's "Your devices" page lists sessions and has a "Sign out this device" button, backed by `deviceSessions.cjs`. A victim changed their password after a phishing attack, and the attacker stayed signed in. Another user discovered they could sign out anyone's session by changing the ID in the request.

Edit `deviceSessions.cjs` so that:

- `revoke(caller, sessionId)` works only on the caller's own sessions;
- `passwordChanged(userId, currentSessionId)` ends every other session of that user and keeps the current one;
- `isValid(id, now)` returns `false` for sessions older than 30 days;
- `list` returns copies, so changing them does not change stored sessions.

Validate your workspace with `ctf challenge validate identity-session-11`.
