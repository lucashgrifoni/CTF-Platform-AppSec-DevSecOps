# admission-controls-policies-weak-lab-v1

Weak admission controls: no policies básicas enforced at the cluster admission layer.

## What is weak
- No OPA/Gatekeeper or Kyverno policies active
- No PodSecurity admission labels
- Admission controls disabled or misconfigured

## Objective
Enable admission controls with policies básicas to enforce security guardrails cluster-wide.
