# Every route through the gateway follows the policy

## Root cause

Gateway configuration is code, but nobody reviewed it as such. The admin route had no authentication and accepted any method, uploads had no body limit and sent data to an HTTP upstream, and the legacy route allowed `TRACE`. Each gap bypassed controls the services assumed the gateway enforced.

## Fix and rationale

The reference gives every route authentication (admin with a required scope), explicit methods, a rate limit, a body limit and an HTTPS upstream, keeping `/health` public. Checking these rules in CI, as this lab does, turns the platform policy into a gate: a new route cannot ship without them.

## Regression checks

The lab checks admin authentication and scope, authentication everywhere, methods, rate and body limits and HTTPS upstreams, then that `/health` stays public and `/orders/*` is unchanged.
