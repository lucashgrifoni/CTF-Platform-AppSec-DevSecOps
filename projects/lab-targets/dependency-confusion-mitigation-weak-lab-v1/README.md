# dependency-confusion-mitigation-weak-lab-v1

Weak dependency confusion mitigation: internal packages resolvable from public registry.

## What is weak
- No scope/namespace isolation for internal packages
- Public registry takes precedence over the private registry
- No dependency confusion mitigation controls

## Objective
Apply dependency confusion mitigation controls: scoped packages, registry precedence, and name reservation.
