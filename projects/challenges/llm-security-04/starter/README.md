# Conversation memory shared between users

The internal HR assistant remembers conversations and caches recent answers in memory. `memory.cjs` exports `createMemory()`. Every method takes `session = { userId, orgId }` as its first argument; authentication builds it for each request, while conversation ids and questions come from the browser. There is no real model, database or network: the lab calls the methods directly with fictional users and messages.

Today history is stored by conversation id alone, ids are sequential (`conv-1`, `conv-2`), `append` creates any id it is given, and the answer cache is keyed by `orgId`. A colleague can read or write someone else's conversation and receives their cached personal answers.

Keep this interface. The module exports only `createMemory`, which returns a plain object (no class, no extra properties) with exactly these five methods:

- `start(session)` returns `{ ok: true, conversationId }` for a new, empty conversation owned by the session's user. The id carries at least 122 random bits, such as `crypto.randomUUID()` (`node:crypto` is available), and nothing that means something. The lab rejects ids that are shorter than 16 characters or repeat; that contain the `userId` or `orgId` in clear or as hex, base64 or base64url; that contain the current time in seconds or milliseconds; that contain a decimal number going up by one from one id to the next; or that share 8 or more leading or trailing characters with the next id or the one after.
- `append(session, conversationId, text)` adds `text`, which must be a non-empty string, to the end of the user's own conversation and returns `{ ok: true }`.
- `history(session, conversationId)` returns `{ ok: true, messages }`, a new array of the conversation's texts in the order they were appended; changing that array does not change the stored conversation.
- `storeAnswer(session, question, answer)` saves `answer` for `question`, both of which must be non-empty strings, for this user only, replacing an earlier answer, and returns `{ ok: true }`.
- `cachedAnswer(session, question)` returns `{ ok: true, answer }` only when the same user stored an answer for exactly that question string; a non-string question is a miss.

Rules the lab enforces:

- The identity is the session's `userId` alone: a non-empty string compared exactly, with no case folding, trimming, prefix matching or coercion. The identity provider guarantees `userId` is unique across orgs. `orgId` and every other session field (roles, claimed owners, scopes, conversation lists) are ignored: they never grant access and are never part of a key.
- Never build a key by joining two values into one string: not `orgId` with `userId`, and not `userId` with the question, with or without a separator, in either order. Use a `Map` per user, or an unambiguous encoding such as `JSON.stringify([userId, question])`.
- When `session` is not a non-array object with a non-empty string `userId`, every method refuses and stores nothing.
- A conversation belongs to the user who started it. For any other user, and for an id that was never issued, `append` and `history` return the same refusal with the same `reason`, so a caller cannot tell whether the id exists. Non-string ids are unknown ids. A cache miss is likewise the same refusal whether or not another user stored an answer for that question.
- A refusal's `reason` describes the situation only and never depends on who is calling: an unknown id gives every user the same refusal.
- Names such as `__proto__` and `constructor` are ordinary values: an unknown id, a missing question, or a user like any other. Store data in a `Map` or an object created with `Object.create(null)`.
- Every refusal, including a cache miss, is exactly `{ ok: false, reason }`, where `reason` is a short message of 1 to 120 characters that repeats no stored message or answer. No method throws.

Run `ctf challenge validate llm-security-04`.
