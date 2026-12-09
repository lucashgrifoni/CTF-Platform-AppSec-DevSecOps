# An AI reviewer that a pull request cannot take over

## Root cause

The workflow combined every risky ingredient: untrusted pull request content flowing into the model and the shell, secrets available through `pull_request_target`, broad tokens and an agent allowed to change and merge code. A single crafted pull request could inject instructions, exfiltrate secrets or merge itself. Several 2025 incidents followed this pattern.

## Fix and rationale

The reference runs on `pull_request`, passes untrusted text through environment variables instead of interpolation, limits the token to reading code and writing comments, removes the admin token and makes the agent advisory. Its output is reviewed by people, and nothing it says changes the repository by itself.

## Regression checks

The lab parses the workflow and checks the trigger, interpolation, autonomous actions, permissions and tokens, then that the reviewer still runs with its key.
