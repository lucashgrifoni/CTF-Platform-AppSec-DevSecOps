# Log what the threat model says you will need

The threat model for `lab-payments-api` lists six threats. For each one, the investigator who handles it later needs specific facts in the logs:

| ID | Threat | Fields needed |
|---|---|---|
| T1 | Password spraying against /login | `timestamp`, `sourceIp`, `username`, `requestId` |
| T2 | A stolen refresh token used from a new place | `timestamp`, `userId`, `sessionId`, `sourceIp` |
| T3 | An insider issuing refunds to their own card | `timestamp`, `actorId`, `orderId`, `amountCents` |
| T4 | Broken object-level authorization probing | `timestamp`, `actorId`, `resource`, `action` |
| T5 | An admin weakening a security setting | `timestamp`, `actorId`, `setting`, `oldValue`, `newValue` |
| T6 | A merchant's payout bank account switched by an attacker | `timestamp`, `actorId`, `merchantId`, `sourceIp` |

`logging-requirements.json` only specifies a generic request log. Add events so each threat is covered by at least one event that lists the threat ID in `threats` and includes all of its fields. No event may require a password, token, PIN, CVV or card number. Keep `http.request`, and add `requestId` to it so events can be joined.

Validate your workspace with `ctf challenge validate observability-08`.
