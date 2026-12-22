# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Fix Path Traversal (Fix-it) (`fix-path-traversal-01`)

- Explain path traversal in a fictional local scenario
- Apply a boundary check after path.resolve in the lab code

### Reflected XSS hardening baseline (`web-monolith-03`)

- Identify XSS surfaces
- Add mitigation and regression test

### SQL injection: parameterization and least privilege (`web-monolith-07`)

- Identify dangerous concatenation
- Apply parameterized queries

### Command injection in network diagnostics (Hunt + Fix) (`web-monolith-13`)

- Explain how separators and substitutions turn one command line into several programs
- Run external programs with an argument list and an allowlist for the input format

### Archive extraction that writes outside its folder (Zip Slip) (`web-monolith-14`)

- Explain how entry names in an archive can write outside the extraction folder
- Resolve each target, check it structurally against the destination and refuse the whole archive on a bad entry

### Template injection in a shipping email (Hunt + Fix) (`web-monolith-15`)

- Explain how user text inside template source becomes template code
- Keep templates fixed, pass user text as data and give templates only the values they show

### XML import that resolves external entities (XXE) (`web-monolith-16`)

- Explain how a document's own DTD can pull server files into parsed data or expand into huge values
- Configure XML reading with DTDs and custom entities turned off while keeping standard escapes

## Concept cards

### Output encoding and templating baseline (`web-monolith-02`)

- Understand the vector and the mitigation
- Apply encoding/sanitization according to context

### SSRF allowlist and DNS hardening (`web-monolith-04`)

- Model SSRF in a local scenario
- Implement allowlist and robust validations

### CSRF protection in a critical flow (`web-monolith-05`)

- Explain CSRF
- Apply token/headers and validate origin

### File upload: validation and secure storage (`web-monolith-06`)

- Apply type/size validation
- Avoid execution and indirect path traversal

### Open redirect and URL validation (`web-monolith-08`)

- Explain impact
- Apply allowlist and canonicalization

### Insecure deserialization / type confusion (`web-monolith-09`)

- Recognize insecure patterns
- Apply safe formats and validation

### Security headers and hardening baseline (`web-monolith-10`)

- Apply relevant headers
- Avoid insecure configurations

### SSR/templating: protection against data leakage (`web-monolith-11`)

- Avoid leakage in SSR
- Instrument secure logging

### Vulnerable dependency: triage and patch (`web-monolith-12`)

- Identify vulnerable dependency
- Apply fix and validate without breaking changes
