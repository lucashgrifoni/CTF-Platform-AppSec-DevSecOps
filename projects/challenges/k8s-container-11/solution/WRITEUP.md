# The webhook sender only talks to the partner

## Root cause

`0.0.0.0/0` in an egress rule means every IPv4 address, including private ranges, other pods and `169.254.169.254`. An SSRF bug in a service that calls customer-supplied URLs becomes a way to steal node credentials from the metadata API and reach internal databases.

## Fix and rationale

The reference allows the partner range on 443 and DNS, nothing else. Defense in depth also means validating URLs in code, requiring IMDSv2 with a hop limit of 1 so pods cannot reach node metadata, and routing outbound calls through an egress proxy when the partner list grows.

## Regression checks

The lab tries the metadata address, private ranges, another namespace, a random internet host and the partner on port 80 (all denied), then the partner on 443 and DNS (allowed).
