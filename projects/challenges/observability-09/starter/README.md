# Detect SSRF in the egress logs

All outbound traffic from the lab app servers goes through a proxy that logs `{ at, sourceHost, method, url, destIp, destPort, bytesOut }`. `detect(entries)` in `egressDetect.cjs` only flags URLs that contain `169.254.169.254`, so an attacker who used a hostname that resolves to that address, or the same IP written as a decimal number, went unnoticed.

Edit `egressDetect.cjs` so it returns findings with these `rule` names:

- `metadata-access`: `destIp` in `169.254.0.0/16` (or the IPv6 metadata range `fd00:ec2::/64`);
- `internal-address`: `destIp` in a private or loopback range (`10/8`, `172.16/12`, `192.168/16`, `127/8`, `100.64/10`, `fc00::/7`, `::1`);
- `unusual-port`: `destPort` other than 80 or 443;
- `unusual-scheme`: a `file:`, `gopher:`, `dict:`, `ftp:` or `ldap:` URL;
- `large-upload`: one source host sending more than 50 MB in the log (flag it once).

Normal HTTPS calls to partner APIs raise nothing.

Validate your workspace with `ctf challenge validate observability-09`.
