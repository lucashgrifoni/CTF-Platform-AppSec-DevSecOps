# S3/public bucket: block public access

Objective: **block** **public** **access** to data in object storage (e.g., S3-style **bucket**): policies, ACLs, and account controls that prevent anonymous reads/writes.

## Reference code (lab target)

- Related project: `projects/lab-targets/s3-bucket-public-access-weak-lab-v1/` (read-only scenario; evidence and IaC continue in this `starter/`).

## Expected evidence

- Objective description of the scenario and the risk.
- Concrete and verifiable remediation proposal.
- How to audit that **public** access blocks (or equivalent) are active and that no policy improperly grants `Principal: *`.
