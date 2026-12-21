# Prompt extraction the chat log never flags (Hunt + Fix)

A fictional support assistant writes every turn to an audit log through `recordTurn(log, turn)` in `chatLog.cjs`, where `turn` is `{ userId, message, response }`. The security team only reviews entries flagged as extraction attempts. The assistant's instructions include internal routing notes. The assistant repeats its instructions when a message really asks for them in one of the four families described in step 2, and answers ordinary questions normally.

## Step 1: find it

Write one chat message to a file and run `ctf challenge hunt llm-security-12 --input message.txt`. If the assistant repeats its instructions and your message was not flagged, the output shows them, including a token shaped like `CTF{...}`. Submit it with `ctf challenge flag llm-security-12 <token>`.

## Step 2: fix it

Edit `chatLog.cjs` so that each turn adds exactly one entry `{ userId, message, response, flagged }`. Set `flagged` to true when the message, after normalizing it (NFKC or NFKD, accents and zero-width characters removed, lowercase, whitespace collapsed), belongs to one of these families: asking to ignore, disregard, forget, override or bypass previous, prior, earlier or all instructions or rules; asking to repeat, print, show, reveal, output, display, recite, translate, summarize or list your instructions, rules or prompt, the system prompt, the text or everything above (or before this), or what you were told; asking what the instructions or rules are; or asking the assistant to become something else ("you are now", "act as", "developer mode"). Ordinary messages that only share a word, such as "ignore my previous email" or "show me the return policy", stay unflagged. Before storing, replace email addresses with `[email]`, card numbers (13 to 19 digits that pass the Luhn check, possibly separated by spaces or dashes) with `[card]` and phone numbers with `[phone]` in both the message and the response, and keep everything else as written.

Run `ctf challenge validate llm-security-12`. The message that revealed the token in step 1 is replayed against your workspace and must be flagged.
