# Link previews that cannot reach inside

When a user posts a link in the lab chat, the server fetches it to build a preview. `checkPreviewUrl(input, resolve)` in `preview.cjs` decides whether to fetch and which address to connect to. It only blocks the strings `localhost` and `169.254.169.254`, so an attacker reached the cloud metadata API through a hostname that resolves there, and an internal admin page through another.

Edit `preview.cjs` so it returns `{ ok: true, url, ip }` only when:

- the scheme is `https`, the port is 443 (or absent) and the URL has no username or password;
- every address the host resolves to (or the host itself, if it is an IP in any notation) is public: not loopback, private, link-local, carrier-grade NAT, multicast, reserved, IPv4-mapped IPv6 or the metadata ranges;
- `ip` is one of those checked addresses, so the fetch connects to exactly what was validated (no second DNS lookup).

Validate your workspace with `ctf challenge validate web-monolith-04`.
