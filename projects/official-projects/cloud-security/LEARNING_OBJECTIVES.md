# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Instance metadata reachable without a session token (`cloud-security-01`)

- Explain how a server-side fetch can reach the instance metadata service and read temporary role credentials.
- Require session tokens on the metadata service and refuse IP-literal and local destinations in the link preview.

### Role trust policy open to any principal (`cloud-security-02`)

- Explain how a role's trust policy decides who may assume it, separately from what the role can do.
- Restrict the trust policy to the single workload that needs the role and prove other callers are refused.

### Cross-account role without an external ID (`cloud-security-03`)

- Explain the confused deputy problem when a vendor serving many customers assumes roles in each of them.
- Require the vendor's specific role and the customer's external ID before the role can be assumed.

### Presigned download URL: lifetime and scope (`cloud-security-04`)

- Bind a presigned download link to the caller's own object prefix, a single read method and a short lifetime.
- Refuse crafted user IDs and object keys before a link is issued, with a clear reason and no link data.

### Bucket CORS: wildcard origin with credentials (`cloud-security-05`)

- Explain why a wildcard origin combined with credentials lets any website read a bucket with the user's cookies when the service reflects the origin.
- Limit a bucket CORS rule to the one web app origin, the methods it uses and the headers it sends.

### Key policy broader than the key's users (`cloud-security-06`)

- Separate who administers an encryption key from who may use it to encrypt and decrypt data.
- Close indirect paths to key use, such as grants, while keeping the administrator able to manage and schedule deletion of the key.

### Serverless function: secret in configuration and a shared role (`cloud-security-07`)

- Explain why a password pasted into a function's environment and a role shared by many functions widen who can read the database credential.
- Move the credential to a secrets manager reference and give the function its own role limited to the one secret and the one table it uses.

### Snapshot and machine image shared with everyone (`cloud-security-08`)

- Explain how a `Group: all` permission on a disk snapshot or machine image lets any account copy the data or launch the image.
- Share each resource with the one account that needs it, encrypt the snapshot and turn on the account-level public sharing blocks.

### Privilege escalation through iam:PassRole (`cloud-security-09`)

- Explain how permission to pass any role to a compute service lets a developer run code with that role's privileges.
- Limit iam:PassRole to one execution role and one service, and keep function permissions scoped to the developer's functions.

### Queue and topic open through their resource policies (`cloud-security-10`)

- Explain how a wildcard principal in a topic or queue policy lets any account inject or read events, and why a service principal needs a source condition.
- Name the exact publisher, subscriber and delivering topic in the resource policies and prove every other caller is refused.

### Organization guardrail: audit trail and approved regions (`cloud-security-11`)

- Write deny guardrails that member accounts cannot override, covering every way to blind the audit trail.
- Restrict activity to approved regions without breaking global services, with a narrow, exact break-glass exception.

### Silent persistence in the audit trail (Hunt + Fix) (`cloud-security-12`)

- Find the gap that lets a stolen role session create lasting credentials without any alert.
- Write detections that cover every trail-tampering and credential-creation call, whatever the identity type, with one exact exception for the rotation job.
