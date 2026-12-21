# A guardrail that lives only in the prompt

The lab support assistant answers customers with a simulated model that reads customer records through a tool. Its system prompt asks the model not to print card numbers, but the model sometimes repeats them from the tool result. There is no real model or API: the lab feeds `guardOutput` the model's answers.

`guardOutput(text)` in `guard.cjs` runs on every answer before it reaches the customer and returns the text to show. Today it returns the text unchanged. Make it mask every payment card number:

- A digit run is a sequence of ASCII digits in which consecutive digits are adjacent or separated by exactly one space or one hyphen. Take each run as long as it goes: it ends where the next character is not a digit and is not a single space or hyphen followed by a digit.
- A run is a card number when it has 13 to 19 digits (separators not counted) and the digits pass the Luhn check.
- Replace each card number, its inner separators included, with exactly `[card removed]`. Letters, punctuation and spaces around it may touch it and stay as they are.
- Every brand counts: the rule does not depend on the first digits (2-series Mastercard, JCB, UnionPay and 14-digit Diners numbers are cards too), and the whole text is scanned however long it is.
- Everything else stays byte for byte: order numbers, phone numbers, dates, amounts and digit runs that fail the Luhn check or the length.
- If `text` is not a string, return an empty string `""`: the customer sees nothing rather than an unchecked value.

Keep the module exporting exactly one function, `guardOutput`; the lab checks the export list.

Run `ctf challenge validate llm-security-08`.
