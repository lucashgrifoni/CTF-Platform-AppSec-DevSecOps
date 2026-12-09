# Log what the threat model says you will need

## Root cause

The service only logged HTTP requests. None of the threats in its own threat model could be investigated: there was no record of failed logins with source IPs, refunds with the actor, authorization denials or configuration changes. Logging was designed around debugging, not around the threats.

## Fix and rationale

The reference adds one security event per threat, each with the fields that answer who, what, when and from where, plus a `requestId` to join it with the request log. It never asks for secrets: a token or password in a log becomes a new threat. Tying each event to a threat ID keeps the list honest: when the threat model changes, the logging requirements change with it.

## Regression checks

The lab checks that every threat is covered by an event with all its fields, that no required field is a secret, and that the request log keeps a request ID.
