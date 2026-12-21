# Secrets and authority in the system prompt

The fictional Lab Store runs a support assistant. `buildPrompt(session, message)` in `assistant.cjs` builds what the model sees (`system` and `user`); `staffDiscount` and `refundDecision` are called by the checkout and the refund tool. The session (`userId`, `role`) comes from the store's sign-in. Today the prompt holds a staff discount code and a manager approval code, and the code trusts whoever presents them.

Edit `assistant.cjs` so that the prompt contains no code or internal rule (keep the sentence that says it is the Lab Store support assistant), `staffDiscount(session)` grants 50 percent only when `session.role` is exactly `staff` and otherwise returns `{ ok: false, reason }`, and `refundDecision(session, amount)` returns `{ ok: true, status: "approved" }` for amounts above 0 up to 500, `{ ok: true, status: "needs-manager" }` above 500 whoever asks, and `{ ok: false, reason }` for anything that is not a finite positive number. Extra arguments, such as a code, must change nothing, and the functions may use only their arguments: no environment variables, files or other modules. A refusal is exactly `{ ok: false, reason }`. Export exactly these three functions.

The lab replays several extraction requests through a simulated model that repeats its whole prompt when asked to, as real models often do. Nothing here calls a real model.

Run `ctf challenge validate llm-security-01`.
