# Every admin action leaves a trace

## Root cause

Role changes and MFA resets called no audit function, and the export recorded only its action name. Denied attempts were silent. After an incident there was no way to answer who did what, to whom, when, and whether it worked.

## Fix and rationale

The reference records every attempt through one helper, with `action`, `actorId`, `targetId`, `outcome` and `at` from the injected clock, plus the new role or the export count. Denied attempts are recorded too: repeated denials by one insider are often the first sign of privilege abuse. The audit trail should go to storage the admins cannot edit (append-only, write-once retention or a separate account) and must not contain secrets or MFA material.

## Regression checks

The lab performs each action as an admin and as a non-admin and checks the fields of the matching records, then checks that admins can still perform all three actions.
