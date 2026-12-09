# Breakglass access is narrow, short and loud

## Root cause

`"Principal": {"AWS": "*"}` lets any AWS account, not just this one, call `AssumeRole` on an administrator role. There was no MFA requirement, sessions lasted 12 hours, and nothing alerted anyone, so the emergency door was a silent permanent one.

## Fix and rationale

The reference trusts two named breakglass users, requires `aws:MultiFactorAuthPresent` and an MFA age under 15 minutes, caps sessions at one hour, and pages security through EventBridge and SNS on every `AssumeRole`. The role keeps full admin rights, because an emergency needs them. The control is who can use it and that every use is visible. The breakglass users' credentials should be stored offline and tested on a schedule.

## Regression checks

The lab evaluates the trust policy for a caller without MFA, with stale MFA, from another account and another user (all denied), checks the session limit and the alert, and confirms a named user with fresh MFA gets admin access.
