# An AI policy the tooling can enforce

The engineering org's AI gateway checks every prompt and every merge of AI-authored code against `ai-policy.json`. Right now the policy allows any tool, any data and unreviewed merges. Legal and security agreed on these rules:

- only `lab-copilot-enterprise` (an **external** service) and `lab-selfhosted-llm` (**self-hosted**) are approved; list them in `approvedTools` and map them in `toolHosting`;
- external tools may receive `public` and `internal` data; the self-hosted model may also receive `confidential`; nothing may receive `customer-data` or `secrets`;
- files under `secrets/**` and `customer-exports/**`, `*.pem` files and `.env` files are never sent (`blockedPaths`, globs with `**` and `*`);
- AI-authored changes need at least one human approval and the AI label to merge.

The lab evaluates usage events against your policy.

Validate your workspace with `ctf challenge validate ai-security-03`.
