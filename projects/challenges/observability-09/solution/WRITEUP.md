# Detect SSRF in the egress logs

## Root cause

The rule matched the metadata IP as text in the URL. Attackers use hostnames that resolve to it, decimal or hex forms, or redirects, and none of those contain the string. Internal addresses, odd ports, other schemes and bulk uploads were not checked at all.

## Fix and rationale

The reference decides on `destIp`, the address the proxy actually connected to, using CIDR ranges for metadata and private networks. It also flags non-web ports, non-HTTP schemes and a source host whose uploads exceed 50 MB. Detection complements prevention: egress allowlists and IMDSv2 stop most of this, and these rules show when something tries anyway.

## Regression checks

The lab feeds metadata access through a hostname and a decimal IP, an internal database address, an unusual port, a gopher URL and a large upload (all flagged), then normal partner calls (nothing).
