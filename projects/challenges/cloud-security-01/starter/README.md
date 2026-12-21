# Instance metadata reachable without a session token

A fictional web app runs on a cloud instance with a role attached. Its link preview feature fetches the URL a user pastes and returns the page. `preview.cjs` tries to block the instance metadata service with a string check, and `instance.json` holds the instance's metadata settings.

Fix both files. In `instance.json`, require session tokens for the metadata service (`httpTokens: "required"`), set `httpPutResponseHopLimit` to 1, and keep the endpoint enabled because the cloud SDK on the instance still needs it. In `preview.cjs`, `fetchPreview(url, transport)` must parse the URL with `new URL`, accept only the http and https schemes, and refuse `localhost` and its subdomains (with or without a trailing dot) and every IP literal: any IPv4 address in any notation, public or private, and any IPv6 address. A refusal returns `{ ok: false, reason }` without calling `transport`. A named public site such as `https://docs.lab.test/guide` must still return `{ ok: true, body }`.

The lab uses an in-memory metadata simulator and a fake transport. Nothing here opens a network connection.

Run `ctf challenge validate cloud-security-01`.
