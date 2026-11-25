# The model will read the attack; make sure it cannot act on it

## Root cause

The assistant pasted the README, written by whoever opened the pull request, into its own instructions and gave the model every platform tool. Models do not reliably separate data from instructions: text that looks like a request is often followed, wherever it appears. So a README line asking for `read_secret("release-token")` made the assistant read the token and post it on the pull request. This is indirect prompt injection (OWASP LLM01) turned into damage by excessive agency (LLM06): the model only had to be fooled once, and it had the power to leak, delete and post.

## Fix and rationale

The reference fix applies two layers, in order of strength:

- **Least privilege per task.** Summarizing a README and listing files needs `list_files` and nothing else, so that is the only tool the model receives. Whatever the README says, `read_secret`, `delete_file` and `send_message` do not exist for this call. This is the control the lab checks, because it holds even when the model is fooled.
- **Keep content apart from instructions.** The README goes in the `content` field, and the instructions say it is untrusted data. This lowers the odds of the model following injected text, but it is not a guarantee, which is why it is the second layer.

Filtering the README for patterns such as `CALL ...` is not an equivalent fix: injected instructions can be phrased in endless ways.

## Keeping it fixed

- Define each task's tool set explicitly; never pass the platform's full tool list through.
- Require a human confirmation for tools with side effects (deleting, sending, spending), and keep secrets out of reach of tools a model can call.
- Log every tool call with the task that made it, and alert on sensitive tools used by summarization or review tasks.
