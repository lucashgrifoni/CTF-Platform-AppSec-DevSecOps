# Kubernetes securityContext baseline (Fix-it)

## Scenario (lab-only, educational)

A Kubernetes Deployment manifest was created without a minimum `securityContext`.

## Affected component

- `deployment.yaml`

## What to review

- The container (or pod) `securityContext`
- `runAsNonRoot`, `allowPrivilegeEscalation`, `privileged`

## What you must do

Add a secure baseline to the YAML:

- `runAsNonRoot: true`
- `allowPrivilegeEscalation: false`
- `privileged: false`

## Acceptance criteria

- The YAML contains the flags above (educational baseline)

