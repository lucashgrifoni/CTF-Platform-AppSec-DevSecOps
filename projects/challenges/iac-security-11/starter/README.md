# Secrets manager: rotation baseline

Objective: configure the **secrets** **manager** with an automatic **rotation** policy and an expiration **baseline** for keys.

## Scenario

The **secrets** **manager** does not have automatic rotation enabled. Long-lived keys remain valid indefinitely without an expiration **baseline** — any undetected compromise keeps the attacker's access permanent.

## Expected evidence

- Objective description of the scenario: lack of **rotation** in the **secrets** **manager** and the risk of long-lived keys.
- Concrete remediation proposal: enable automatic rotation (maximum interval 90 days), define a **baseline** of expiration alerts, audit accesses.
- Hardening strategy with regression test (e.g., validate via CLI/IaC that `automaticRotationEnabled: true`).

## Reference

Lab target: [`secrets-manager-no-rotation-weak-lab-v1`](../../../lab-targets/secrets-manager-no-rotation-weak-lab-v1/).
