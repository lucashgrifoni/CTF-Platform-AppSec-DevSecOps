# Link previews that cannot reach inside

## Root cause

A blocklist of host strings checks the name, not the destination. DNS can point any name at an internal address, URLs accept IPs in decimal, octal, hex and IPv6 forms, and an HTTP client that resolves the name again can be sent elsewhere (DNS rebinding). The server's network position did the rest.

## Fix and rationale

The reference allows only HTTPS on 443 without credentials, resolves the host, requires every answer to be a public address (using CIDR ranges, including IPv4-mapped IPv6 and metadata ranges), and returns the checked address so the fetch connects to it directly. Redirects must be validated the same way or disabled. Egress network policies and IMDSv2 add layers outside the code.

## Regression checks

The lab tries metadata through DNS and encoded IPs, a private address, a mixed DNS answer, IPv6 loopback forms, and bad schemes, ports and credentials (all refused), then a public page with the pinned address.
