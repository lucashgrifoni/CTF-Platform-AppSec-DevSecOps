# Deploy with short-lived credentials

The deploy workflow (`deploy.yml`) uses an AWS access key stored as a repository secret. It never expires and works from anywhere. The team started moving to OIDC: `trust-policy.json` is the IAM trust policy of the role `arn:aws:iam::111122223333:role/lab-app-deploy`, but it trusts every repository in the organization.

Edit both files so that:

- the workflow requests an OIDC token (`id-token: write` on the deploy job) and assumes the role with `role-to-assume`, with no AWS keys anywhere;
- the trust policy accepts only tokens with `aud` `sts.amazonaws.com` and `sub` exactly `repo:lab-org/lab-app:environment:production`, so only this repository's production environment can deploy.

The account ID is fictional. The lab evaluates the trust policy against the claims different workflows would present.

Validate your workspace with `ctf challenge validate cicd-security-08`.
