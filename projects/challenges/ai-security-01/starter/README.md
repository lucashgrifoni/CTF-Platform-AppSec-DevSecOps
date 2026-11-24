# Limit the context in a support prompt

A support-ticket preview includes fields intended only for the local support desk. Edit `prompt.cjs`. The input is a structured fixture. Only `topic` and `summary` are approved, preclassified public strings. Every other field is private, including fields added later.

Return the preview as two lines, `Topic: <topic>` then `Summary: <summary>`, preserving both approved strings exactly. Keep fixtures in memory. No logging, model, or external service is needed.

Validate your workspace with `ctf challenge validate ai-security-01`.
