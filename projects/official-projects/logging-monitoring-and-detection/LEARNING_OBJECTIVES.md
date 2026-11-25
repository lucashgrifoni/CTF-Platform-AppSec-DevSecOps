# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Detection rule: brute-force (`observability-03`)

- Define signal
- Minimize false positives

### Log forging with line breaks (Hunt + Fix) (`observability-13`)

- Explain how a line break in a logged field creates a forged record
- Encode control characters or write structured records so one event is always one record

## Concept cards

### Log redaction: secrets/PII (`observability-01`)

- Apply redaction
- Avoid leakage in logs

### Audit logging: critical events (`observability-02`)

- Choose events
- Ensure minimum integrity

### Alert fatigue: tuning baseline (`observability-04`)

- Reduce noise
- Prioritize useful alerts

### Structured logging: correlation ids (`observability-05`)

- Add correlation ids
- Avoid sensitive data

### Tamper-evident logs baseline (`observability-06`)

- Avoid silent changes
- Define retention and integrity

### Sensitive actions: alerting (`observability-07`)

- Alert on sensitive actions
- Define severity and context

### Threat modeling: logging requirements (`observability-08`)

- Define requirements
- Avoid oversharing

### Detection: SSRF and egress anomalies (`observability-09`)

- Define egress metrics
- Create a detection rule

### Incident timeline: audit correlation (`observability-10`)

- Correlate events
- Generate explainable timeline

### AuthZ failures: secure logging (`observability-11`)

- Log useful failures
- Avoid PII and brute-force aids

### Detection-as-code workflow (`observability-12`)

- Version rules
- Apply reviews and gates
