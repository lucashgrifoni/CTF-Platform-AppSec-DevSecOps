# Untrusted code stays off the production runner

`ci.yml` runs tests and deploys on a self-hosted runner inside the production network. Tests run for every pull request, so any contributor's code executes on a machine that can reach production, keeps state between jobs, and holds a token with default permissions.

Edit `ci.yml` so that:

- no job reachable from a pull request runs on the self-hosted runner; `test` runs on `ubuntu-24.04`;
- `deploy` runs only for pushes to `main` (`github.event_name == 'push'`), needs `test`, and uses the `production` environment;
- the workflow token is `contents: read` by default, and checkout uses `persist-credentials: false`;
- the deploy job starts with `step-security/harden-runner` with `egress-policy: block`, allowing only `github.com:443` and `deploy.lab.internal:443`.

Action references are pinned to commit SHAs; keep them pinned. The lab reads the workflow as YAML.

Validate your workspace with `ctf challenge validate cicd-security-05`.
