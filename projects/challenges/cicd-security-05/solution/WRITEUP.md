# Untrusted code stays off the production runner

## Root cause

Pull request jobs ran on a persistent self-hosted runner with access to the production network. A malicious pull request could read secrets left on disk, plant a backdoor for the next deploy job, or reach internal services. The default token permissions and the persisted checkout token made it worse.

## Fix and rationale

The reference runs untrusted jobs on GitHub-hosted runners, keeps the self-hosted runner for the deploy job only (push to `main`, after tests, in a protected environment), sets a read-only default token, stops persisting credentials, and blocks deploy egress to the endpoints it needs. Self-hosted runners should also be ephemeral (a fresh machine per job). GitHub's documentation recommends never using self-hosted runners for public repositories' pull requests.

## Regression checks

The lab parses the workflow and checks which jobs pull requests can reach, token scope, persisted credentials, deploy egress and gating, then that tests and deploy still run.
