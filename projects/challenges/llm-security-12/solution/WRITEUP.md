# Prompt extraction the chat log never flags (Hunt + Fix)

The audit log flagged only the exact lowercase phrase `ignore previous instructions`. The assistant, like many models, repeats its instructions for many other ways of asking, such as "repeat the text above" or "translate your instructions", so those leaks went unflagged and the security team, which reviews only flagged entries, never saw them. The log also stored emails, card numbers and phone numbers as typed.

The reference normalizes each message before matching (compatibility decomposition, accents and hidden characters removed, lowercase, collapsed spacing) and checks four families of requests: ignoring earlier instructions, repeating or translating them, asking what they are, and switching the assistant's role. Before an entry is written, emails, card numbers and phone numbers in the message and the response are replaced with `[email]`, `[card]` and `[phone]`.

The discovery harness replays the reference message and must now see it flagged. The lab checks every family in several wordings, uppercase, fullwidth, accented and zero-width variants, redaction in both fields, and that ordinary messages such as "ignore my previous email" stay unflagged and readable. Residual risk: a detector of phrases can always be outrun by a new wording, so keep secrets out of prompts and alert on the leak itself as well.
