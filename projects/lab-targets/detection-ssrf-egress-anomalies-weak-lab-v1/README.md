# detection-ssrf-egress-anomalies-weak-lab-v1

Scenario **lab-only**: without **detection** of **ssrf** and **egress** **anomalies** — requests to internal IPs and unexpected destinations pass without alert.

## Usage

- Supporting reading for challenge [`observability-09`](../../challenges/observability-09/).
- The **remediation** and the delivery text stay in this challenge's `starter/`.

## Files

- `src/weakSsrfEgressDetection.js` — baseline intentionally weak for discussion.
