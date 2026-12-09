# Tool calls from a model are untrusted input

## Root cause

The gate treated model output as trusted. Prompt injection in a ticket can make the model propose any call, and the gate's path check used `startsWith` on a joined path (a sibling directory with the same prefix passes), while network and shell tools were always allowed. The agent had the permissions; the attacker supplied the intent (OWASP LLM06, excessive agency).

## Fix and rationale

The reference resolves paths and checks that they stay inside the workspace, keeps CI and git configuration for humans, allowlists network hosts, runs only exact known-safe commands without approval and refuses unknown tools. The model can still be manipulated, but what it can do is bounded. Running the agent in a sandbox with no credentials it does not need adds a second boundary.

## Regression checks

The lab tries traversal, a prefix-sharing sibling, an absolute path, exfiltration, arbitrary and chained shell commands, CI configuration writes and an unknown tool (all refused), then normal file, network and command work.
