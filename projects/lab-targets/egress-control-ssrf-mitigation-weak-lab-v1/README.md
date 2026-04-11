# egress-control-ssrf-mitigation-weak-lab-v1

Weak egress control and SSRF mitigation: unrestricted outbound traffic from pods.

## What is weak
- No egress NetworkPolicy — all outbound allowed
- No SSRF protection for internal metadata endpoints
- No allowlist for external destinations

## Objective
Apply egress control with NetworkPolicy and SSRF mitigation controls.
