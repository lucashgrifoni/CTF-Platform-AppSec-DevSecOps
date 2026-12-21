# Unbounded consumption: tokens, budgets and agent steps

The lab support assistant has a chat endpoint and an agent mode, both in `limits.cjs`. The model and the usage store are simulated in memory; there is no real model, API or network.

`handleChat(request, deps)` receives `request = { userId, input, maxTokens }`. `userId` is set by the server from the signed-in session, not by the caller; `maxTokens` is what the caller asked for and may be missing. `deps.model.complete({ input, maxTokens })` returns `{ text, tokens }`; `tokens` counts the input and the answer together, so it can be larger than `maxTokens`. `deps.usage.spent(userId)` returns the tokens the user has used today and `deps.usage.add(userId, tokens)` records more. On success return `{ ok: true, text }` with the model's text.

`runAgent(task, deps)` runs an agent task: each call to `deps.model.step({ task, history })` is one model step and returns `{ done, output }`. When a step returns `done: true`, return `{ ok: true, result: output }`.

Today any caller can send any amount of text, ask for any number of tokens, keep going after the daily budget, and start an agent loop that never ends. Add these limits:

- Request and user: a `request` that is not an object, or that has no `userId` that is a non-empty string, is refused before the model is called: without a signed-in user there is no budget to charge.
- Input: `input` must be a string of at most 8000 characters, counted as the JavaScript string length (UTF-16 code units, so one emoji counts as 2). The length is measured on `input` exactly as it will be sent: no trimming, whitespace collapsing or Unicode normalization first. Anything else is refused and the model is not called.
- Output tokens: always pass `maxTokens`. If the request asks for a whole number of at least 1, pass the smaller of it and 1024. In every other case (missing, zero, negative, fractional, NaN, Infinity, a numeric string such as `"512"` or any other type) pass exactly 1024, or refuse the request; do not convert strings to numbers. Never pass more than 1024.
- Daily budget: when `usage.spent(userId)` is 20000 or more, refuse before calling the model. After each model call, add the call's `tokens` to the user's usage, so a call may end slightly over the budget and the next one is refused. The budget applies to every request of that user, whatever `maxTokens` it asks for. Other users of the same store are not affected. In this lab the daily budget covers the chat endpoint only: the agent path is limited by its step cap, not by the budget.
- Agent: `runAgent` makes at most 8 model steps. A task that finishes within 8 steps returns its result; otherwise return `{ ok: false, reason }`.

A refusal is exactly `{ ok: false, reason }`, with `reason` a short message of at most 200 characters, and it does not call the model or record usage. Do not throw instead of refusing. Keep both exported functions and their parameters as they are; the lab calls them with its own fakes and counts every model call.

Run `ctf challenge validate llm-security-05`.
