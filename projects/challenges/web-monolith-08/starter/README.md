# After login, stay on the app

The lab app's login page accepts `?next=` and redirects there after a successful login, using `safeRedirect(next)` in `redirect.cjs`. Phishing emails now use `https://app.lab.test/login?next=//attacker.example/phish`: the victim logs in on the real site and lands on a copy that asks for their card.

Edit `redirect.cjs` so it returns a Location that always stays on `https://app.lab.test`:

- only values that are a path starting with a single `/` are allowed;
- values with backslashes, tabs, newlines or other control characters are refused;
- the value is parsed against `https://app.lab.test` and must keep that origin;
- the result is `pathname + search + hash`; anything refused becomes `/`.

Validate your workspace with `ctf challenge validate web-monolith-08`.
