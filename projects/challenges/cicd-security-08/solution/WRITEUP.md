# Deploy with short-lived credentials

## Root cause

A long-lived access key in repository secrets can be exfiltrated by any workflow change or compromised action and used from anywhere until someone rotates it. The first OIDC attempt trusted `repo:lab-org/*`, so any repository in the organization, including pull request and branch workflows, could become the deploy role.

## Fix and rationale

The reference uses OIDC: the job requests a token (`id-token: write`) and exchanges it for credentials that last about an hour. The trust policy pins the audience and the exact subject `repo:lab-org/lab-app:environment:production`, so only jobs gated by the production environment (with its required reviewers) can deploy. Static keys and their secrets should then be deleted.

## Regression checks

The lab checks for static keys, and evaluates the trust policy for another repository, a pull request, a feature branch and a wrong audience (all refused), then the production environment job.
