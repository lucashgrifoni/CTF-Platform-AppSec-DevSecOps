# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Content from documents, web pages, tool output and repositories is passed to the model as data, separated from instructions.
- [ ] Each agent tool is scoped to the task: read-only where possible, no shell or network it does not need.
- [ ] Actions with side effects (writes, sends, payments, deletes) require a human approval or a deterministic check before they run.
- [ ] Prompts, logs and stored conversations are checked for secrets and personal data; redaction happens before the model sees them.
- [ ] Model output is treated as untrusted input wherever it is rendered, executed or stored.
- [ ] A fix proposed by a model is accepted only after a test that fails before it and passes after it.
- [ ] Prompt templates and agent configurations are versioned and reviewed like code.
