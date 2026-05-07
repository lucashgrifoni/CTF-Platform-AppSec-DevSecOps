# Breakglass: secure emergency access

Objective: define a **breakglass** pattern for **emergency** **access** that is auditable and **secure** — with a short TTL and automatic revocation.

## Scenario

The **breakglass** account has no TTL configured. **Emergency** **access** does not require dual approval and does not generate mandatory auditing. Any misuse goes undetected and the credential is not automatically revoked — an unsafe pattern of emergency control.

## Expected evidence

- Objective description of the scenario: lack of TTL and auditing in **breakglass** for **emergency** **access**.
- Concrete remediation proposal: maximum TTL of 4h, dual approval, immediate alert to the security team, automatic revocation after use — a **secure** emergency configuration.
- Hardening strategy with regression test (e.g., validate via IaC that `accessTtlHours <= 4` and `autoRevokeOnExpiry: true`).

## Reference

Lab target: [`breakglass-no-expiry-weak-lab-v1`](../../../lab-targets/breakglass-no-expiry-weak-lab-v1/).
