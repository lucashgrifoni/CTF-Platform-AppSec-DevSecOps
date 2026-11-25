# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Pipeline permissions: least privilege (`cicd-security-01`)

- Reduce permissions
- Avoid excessive tokens

### CI secrets leakage + permissions hardening (Fix-it) (`cicd-security-02`)

- Recognize the risk of secrets leaking into CI logs
- Apply minimum permissions in GitHub Actions (principle of least privilege)

### Workflow input handling: untrusted issue text in run steps (`cicd-security-13`)

- Trace event text across the workflow expression and shell evaluation boundary.
- Preserve issue triage by passing title and body as quoted data to a fixed summary command.

## Concept cards

### Dependency scanning gate (educational) (`cicd-security-03`)

- Interpret findings
- Define a proportional gate

### Artifact integrity: checksums (`cicd-security-04`)

- Generate/validate checksum
- Avoid artifact swapping

### Runner hardening baseline (`cicd-security-05`)

- Isolate runners
- Reduce escape risk

### SAST config: avoid noise, focus on high (`cicd-security-06`)

- Configure baseline
- Reduce false positives

### Branch protections and required checks (`cicd-security-07`)

- Define minimum protections
- Avoid bypass via permissions

### OIDC and short-lived tokens (`cicd-security-08`)

- Avoid long-lived tokens
- Apply OIDC and audience

### Reproducible build: basic checks (`cicd-security-09`)

- Introduce reproducibility
- Detect drift de build

### DAST in a local environment (lab-only) (`cicd-security-10`)

- Run DAST locally
- Interpret results and prioritize

### Policies-as-code pack (educational) (`cicd-security-11`)

- Create minimum policies
- Run locally as a gate

### Release signing: provenance baseline (`cicd-security-12`)

- Sign releases
- Generate verifiable provenance
