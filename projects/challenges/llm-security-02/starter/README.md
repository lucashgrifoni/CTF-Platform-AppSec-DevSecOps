# Retrieval that ranks other tenants' documents first

A fictional support assistant serves many customer companies (tenants) from one document index. `retrieve(index, session, query, k)` in `retrieve.cjs` picks the documents pasted into the prompt. Each document is `{ id, tenantId, groups, text }` and the session, set by the sign-in, is `{ userId, tenantId, groups }`. Today it ranks every tenant's documents together, keeps the top `k`, then filters with a prefix match.

Edit `retrieve.cjs` so that a document is readable only when its `tenantId` equals the session's `tenantId` exactly (a missing or empty session tenant reads nothing) and its `groups` array contains `"*"` or one of the session's `groups`, compared as whole, exact strings (an empty `groups` array means nobody yet, and a session whose `groups` is not an array has no groups). Filter before scoring and ranking, so the top `k` is filled with readable documents. Keep only documents with a score above 0, cap `k` at 10, use 3 when `k` is not a positive integer, return `{ id, text }` objects only, and never change the index.

Score a document by how many words of the query it contains, as the starter does. The lab runs everything in memory.

Run `ctf challenge validate llm-security-02`.
