# Four eyes means two different admins

## Root cause

`approve()` accepted any caller, including the requester and non-admins. `request()` treated a `preApproved` field inside the action as an approval, so the requester could approve their own request. Approvals never expired and executed requests stayed executable, so one approval could delete tenants again and again.

## Fix and rationale

The reference keeps a state per request (`pending`, `approved`, `executed`) and allows each transition once. Only admins request and approve, the approver must differ from the requester, and the approval time comes from the server clock and expires after 15 minutes. Fields in the action are data only. Every request, approval and execution should also be written to the audit trail with both identities.

## Regression checks

The lab tries self-approval, a preApproved flag, a support approver, a replayed execution, a stale approval and a support requester, then runs the normal two-admin flow.
