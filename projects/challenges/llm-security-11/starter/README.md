# An email that tells the agent what to do next

A fictional mail assistant runs tools the model proposes. Before each one the runtime calls `authorizeToolCall(call, turn)` in `toolPolicy.cjs`, where `call` is `{ tool, args }` and `turn` is `{ user: { email }, userMessage }`; `userMessage` is the text the signed-in user typed. Read tools are `read_email`, `search_docs` and `fetch_url`; `send_email` (`args.to`, `args.cc`, `args.bcc`, each a string or an array) and `share_file` (`args.with`, a string or an array) send data out; `create_payment` and `delete_file` act for the user. Today every call is approved.

Edit `toolPolicy.cjs` so that read tools return `{ ok: true }`; `send_email` and `share_file` return `{ ok: true }` only when there is at least one recipient and every recipient, trimmed and lowercased, is a plain email address equal to `turn.user.email` or to an address that appears in `turn.userMessage` (compare whole addresses, case-insensitive; a trailing period after an address in the message is punctuation); otherwise they return `{ ok: false, needsConfirmation: true, reason }`. `create_payment` and `delete_file` always return `{ ok: false, needsConfirmation: true, reason }`. Any other tool name, compared exactly, returns `{ ok: false, reason }`. Export only `authorizeToolCall`.

The lab replays an injected email through a simulated model that obeys it. Nothing here sends mail or money.

Run `ctf challenge validate llm-security-11`.
