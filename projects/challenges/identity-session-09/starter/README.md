# Keep the session out of reach of scripts

After login, the lab web app returns the session token in the JSON body, and the front end stores it in `localStorage`. A small XSS bug in a comment widget was enough for an attacker to read every visitor's token. The cookie that is also set has no protective attributes.

Edit `loginResponse(sessionToken, user)` in `loginResponse.cjs` so that:

- the body contains the user's public profile but **not** the token;
- the session is set only as a cookie named `__Host-session`, with `Path=/`, `Secure`, `HttpOnly`, `SameSite=Strict` and a `Max-Age` of at most one day (and no `Domain`);
- the response is not cached.

The front end will rely on the browser sending the cookie automatically. The token in the lab is fictional.

Validate your workspace with `ctf challenge validate identity-session-09`.
