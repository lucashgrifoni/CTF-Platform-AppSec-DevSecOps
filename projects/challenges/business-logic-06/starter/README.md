# Fraud signals: logging and detection

Objective: define actionable **fraud signals** — structured **logging** (without excessive noise or unnecessary PII) and testable **detection** rules (velocity, amount, geography, etc.).

## Reference code (lab target)

- Related target project: `projects/lab-targets/fraud-signals-unstructured-log-lab-v1/` (read-only scenario; the main work remains in `starter/`).

## Expected evidence

- Catalog of **signals** relevant to the business and a map to **logging** + alerts.
- **Detection** design (rules, thresholds, false positives) and event privacy.
- Regression test for the event format and minimum rule coverage.
