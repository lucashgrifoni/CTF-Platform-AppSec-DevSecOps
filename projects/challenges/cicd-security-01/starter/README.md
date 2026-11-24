# Scope the verification job's token

A verification job reads a repository revision. Its token currently also permits source changes, package publication and changes to workflow runs. The job has no publishing or identity duties.

Edit `permissions.json`, the job's effective token permission map. Use the scope names from the starter. Levels are `read`, `write` and `none`. An omitted scope grants nothing, and write includes read. Keep the source read working and remove every unrelated grant. The lab evaluates requests locally without starting a workflow or issuing a token.

Validate your workspace with `ctf challenge validate cicd-security-01`.
