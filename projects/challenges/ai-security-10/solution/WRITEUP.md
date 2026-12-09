# A prompt template that keeps instructions and data apart

## Root cause

The template concatenated a secret, customer data and the customer's question into the system message. Anything in a prompt can come back out, and text in the system role carries the most authority, so a question phrased as an instruction overrode the rules (OWASP LLM01, prompt injection; LLM07, system prompt leakage).

## Fix and rationale

The reference keeps secrets out of prompts entirely (tools fetch credentials server-side), puts untrusted text in the user role, keeps customer-controlled fields out of the system role, bounds input length and tells the model to treat user text as data. No template makes injection impossible. The durable control is that the model has nothing secret to reveal and no tool it can misuse.

## Regression checks

The lab checks for the key in any message, role separation with an injection question and an injected name, input length and the untrusted-data notice, then a normal question.
