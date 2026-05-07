# networkpolicy-baseline-weak-lab-v1

Weak NetworkPolicy: in the baseline isolation, all traffic allowed by default.

## What is weak
- No NetworkPolicy defined — all ingress/egress allowed
- No pod selector scoping
- No namespace isolation

## Objective
Apply NetworkPolicy baseline to restrict traffic between pods and namespaces.
