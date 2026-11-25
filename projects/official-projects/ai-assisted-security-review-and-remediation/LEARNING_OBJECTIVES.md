# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Prompt hygiene: avoid secrets leakage (`ai-security-01`)

- Define prompt rules
- Avoid sensitive data

### Indirect prompt injection through a README (Hunt + Fix) (`ai-security-13`)

- Explain how text in untrusted content steers an assistant's tool calls
- Limit an assistant's tools to what each task needs and keep untrusted content apart from instructions

### Agent tool with more power than the task needs (`ai-security-14`)

- Limit an assistant's available tools to listing and reading approved logs.
- Resolve exact log names in an in-memory allowlist and explain refusals.

## Concept cards

### AI code review: explainable triage (`ai-security-02`)

- Evaluate suggestions
- Maintain traceability

### Policy: AI use in the SDLC (`ai-security-03`)

- Define policy
- Apply checks locally

### Threat modeling: AI-assisted (`ai-security-04`)

- Model threats
- Validate with human review

### Secure coding with AI: guardrails (`ai-security-05`)

- Avoid insecure patterns
- Apply checklist/linters

### Data governance: classification and redaction (`ai-security-06`)

- Classify data
- Apply redaction and minimization

### Model output: injection and sanitization (`ai-security-07`)

- Model prompt injection
- Apply mitigation and validation

### Human-in-the-loop: approvals and logs (`ai-security-08`)

- Define approvals
- Audit decisions and changes

### AI in CI/CD: risks and gates (`ai-security-09`)

- Define gates
- Avoid insecure autopush

### Secure prompt templates: baseline (`ai-security-10`)

- Create templates
- Avoid sensitive information

### AI remediation QA: deterministic verification (`ai-security-11`)

- Verify changes
- Avoid regressions and partial fixes

### Governance: traceability and auditing (`ai-security-12`)

- Track AI usage
- Audit decisions and data
