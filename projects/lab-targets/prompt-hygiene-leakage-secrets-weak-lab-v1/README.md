# prompt-hygiene-leakage-secrets-weak-lab-v1

Weak prompt hygiene: secrets and PII sent to the LLM without sanitization, causing leakage.

## What is weak
- Secrets injected directly into prompt context
- No leakage prevention before sending to AI provider
- Avoid this pattern: credentials, tokens, or PII in the prompt

## Objective
Apply prompt hygiene controls: sanitize secrets and sensitive data before LLM calls.
