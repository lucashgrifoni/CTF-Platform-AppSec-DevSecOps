# Preferences that cannot rewrite the process

The lab app saves user preferences in the browser and sends them back as JSON. `loadPreferences(json)` in `preferences.cjs` merges them into the defaults with a recursive merge. A tester sent `{"__proto__": {"isAdmin": true}}`: afterwards **every** object in the server process had `isAdmin === true`. Others sent `"pageSize": "1000000"` and `"isAdmin": true` directly.

Edit `preferences.cjs` so that it returns exactly these fields:

- `theme`: `light`, `dark` or `amber` (default `light`);
- `pageSize`: an integer from 10 to 100 (default 20);
- `notifications.email` and `notifications.sms`: booleans (defaults `true` and `false`);
- `isAdmin`: always `false`, never read from the input.

Read each field explicitly as an own property with its expected type. Do not merge the input object, and return the defaults for malformed JSON.

Validate your workspace with `ctf challenge validate web-monolith-09`.
