# Terraform: open ingress (Fix-it)

## Reference code (lab target)

- Related project: `projects/lab-targets/terraform-open-ingress-weak-lab-v1/` (same anti-pattern in `.tf`; the fix continues in this `starter/main.tf`).

## Scenario (lab-only, educational)

The **Terraform** file contains an **ingress** rule that allows access from the **entire world** (**exposed** via **`0.0.0.0/0`** and an overly broad **CIDR**).

## Affected component

- `main.tf`

## What to review

- `ingress` rules and CIDRs
- Exposed ports

## What you must do

1. Remove `0.0.0.0/0` (and `::/0` if present)
2. **Restrict** the network according to the scenario (e.g., internal/documented **CIDR**) and apply **least** **privilege**

## Fix-it — useful vocabulary in the submission

- **Policy**-as-code, IaC **scan**, pipeline **gate**, and PR **review** to prevent regression of open rules.

## Acceptance criteria

- No occurrence of `0.0.0.0/0` or `::/0` in `.tf`

