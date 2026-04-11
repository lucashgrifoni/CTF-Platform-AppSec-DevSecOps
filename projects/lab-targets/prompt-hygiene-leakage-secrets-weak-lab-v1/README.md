# prompt-hygiene-leakage-secrets-weak-lab-v1

Weak prompt hygiene: secrets and PII sent to LLM without sanitization, causing leakage.

## What is weak
- Secrets injected directly into prompt context
- No leakage prevention before sending to AI provider
- Evitar this pattern: credentials, tokens, PII in prompt

## Objective
Apply prompt hygiene controls: sanitize secrets and sensitive data before LLM calls.
