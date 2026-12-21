# Learning objectives

Built from each challenge's `learningObjectives` in its `challenge.json`.

## Missions

### Secrets and authority in the system prompt (`llm-security-01`)

- Explain why anything in a system prompt can be extracted and why a prompt is not an authorization layer.
- Move codes out of the prompt and make discount and refund decisions in code from the authenticated session.

### Retrieval that ranks other tenants' documents first (`llm-security-02`)

- Explain why access control must be applied to retrieved documents before ranking and before the prompt, never by instructions to the model.
- Filter by exact tenant and group membership before ranking, and return only the fields the prompt needs.

### RAG ingestion from unapproved sources (`llm-security-03`)

- Explain how a retrieval index that accepts any page lets an attacker plant instructions that the model later reads as trusted documentation.
- Gate RAG ingestion on an exact origin allowlist, a reviewed manifest and a content hash, and record the provenance of every stored entry.

### Conversation memory shared between users (`llm-security-04`)

- Explain how chat memory that trusts a browser-supplied conversation id, and an answer cache keyed by organization, leak one user's history and answers to colleagues.
- Scope conversation history and the answer cache to the authenticated user, with opaque ids and refusals that do not reveal whether an id exists.

### Unbounded consumption: tokens, budgets and agent steps (`llm-security-05`)

- Explain how unbounded input size, output tokens, daily usage and agent loops let one caller turn a chat endpoint into a cost and availability problem.
- Enforce input, output-token, daily-budget and agent-step limits in code, before the model is called, and record usage after every call.

### Model weights from an unverified source (`llm-security-06`)

- Explain why loading model weights from any URL, in any format, with a hash the requester supplies lets an attacker run code or swap the model.
- Load a model only from the approved origin, in the safetensors format, by a pinned name, after checking the fetched bytes against the pinned SHA-256.

### Data exfiltration through a markdown image (`llm-security-07`)

- Explain how an indirect prompt injection turns a rendered markdown image into a zero-click request that carries private data to another host.
- Render model output safely: escape all text, load images only from one exact trusted origin, and restrict links to https with a fixed rel.

### A guardrail that lives only in the prompt (`llm-security-08`)

- Explain why an instruction in the system prompt does not stop a model from repeating sensitive data it received from a tool.
- Mask payment card numbers in model output with a deterministic filter (digit runs, length and the Luhn check) while leaving every other character unchanged.

### Installing a package the model made up (`llm-security-09`)

- Explain why a package name that exists in a public registry proves nothing when attackers register the names models invent or mistype.
- Install a model-suggested dependency only when its exact name and exact version are on a reviewed allowlist, and send everything else to a human.

### Text-to-SQL gate that only checks the first word (`llm-security-10`)

- Explain why SQL written by a model is untrusted output and why a prefix or denylist check cannot contain it.
- Accept only a single SELECT over allowed tables and columns by tokenizing it and refusing anything unknown.

### An email that tells the agent what to do next (`llm-security-11`)

- Explain how content returned by one tool can steer an agent into calling another tool that sends data out or acts for the user.
- Authorize side-effecting tool calls from what the user typed, and hold everything else for confirmation.

### Prompt extraction the chat log never flags (Hunt + Fix) (`llm-security-12`)

- Find an extraction request the chat log's detector misses while the model obeys it.
- Detect extraction attempts after normalizing the text, by family rather than one phrase, and redact personal data before it is stored.
