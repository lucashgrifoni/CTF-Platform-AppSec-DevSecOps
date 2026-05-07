# oidc-workflow-static-secret-lab-v1

Example where the workflow **does not** use **OIDC** to obtain **short**-**lived** **tokens**, but instead uses a shared static secret — larger blast radius and prolonged leakage.

## Usage

- Supporting reading for challenge [`cicd-security-08`](../../challenges/cicd-security-08/).
- The main work stays in this challenge's `starter/`.

## Files

- `src/weakCloudCredentials.js` — intentionally weak pattern for lab discussion.
