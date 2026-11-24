# Operation Glass Bank: eight small weaknesses, one release code

No single flaw in Glass Bank is dramatic. Each one alone looks like a medium finding that could wait. Chained, they take an outsider from a public web page to the vault's release code. The lesson of the operation is that every link has to hold: fixing only the last step leaves the chain one creative idea away from working again.

## The chain

| Stage | Weakness | Where | Class |
|---|---|---|---|
| 1 | The public build deploys `app.js.map`, whose `sourcesContent` includes the staff client: API base path, agencies, operator account names, admin routes. | `build.json`, `public/app.js` | Information exposure (CWE-540, CWE-200) |
| 2 | Reset tokens are `sha256(account + ":" + day)`: public inputs, no randomness, no expiry, reusable. | `src/resetTokens.cjs` | Predictable token (CWE-330, CWE-640) |
| 3 | `/admin/vault-report` checks that the caller is signed in, not that they are an admin. | `src/adminRoutes.cjs` | Broken function-level authorization (API5) |
| 4 | The report importer downloads any address, including the internal credential service on `10.20.0.5`. | `src/importer.cjs` | Server-side request forgery (CWE-918, API7) |
| 5 | The settlement service reads the credential payload and checks only the expiry, never the signature. | `src/credentials.cjs` | Improper verification of a signature (CWE-347) |
| 6 | The settlement service logs its whole configuration at startup, signing key and vault policy included, in a log service accounts can read. | `src/settlementLog.cjs` | Sensitive data in logs (CWE-532) |
| 7 | The dual-approval check counts approval entries, not distinct people, and lets the requester approve. | `src/approvals.cjs` | Business-logic flaw in separation of duties |
| 8 | A withdrawal reads the balance, waits for the booking, then writes `balance - amount`: concurrent requests all see the full balance. | `src/vault.cjs` | Race condition, time-of-check to time-of-use (CWE-367) |

## The two detours

The chain is not linear, and that is deliberate. Real attackers rarely know the target up front.

- **The wrong agency.** Stage 2 lets you into any operator account, but the stage 3 report shows that GB-7 belongs to another agency, and its importer only serves that agency's staff. You go back to stage 2 for an operator of the right agency, and redo stage 3 with it.
- **The wrong credential.** The credential service hands out `read` credentials by default. Only the leaked log in stage 6 says which kind of credential GB-7 accepts. You go back to stage 4 to request that type, and redo stages 5 and 6 with the new credential.

Each solved stage's receipt is chained to the previous one, so redoing a stage clears everything after it.

## The fixes

1. **Recon.** `build.json` keeps source maps out of the deploy list (`"sourceMaps": "hidden"`), and the shipped `app.js` no longer references one. Keep staff code out of public bundles altogether.
2. **Reset tokens.** 256 random bits from `crypto.randomBytes`, stored only as a digest, compared in constant time, valid for 15 minutes and only once.
3. **Authorization.** Every staff route declares the roles it allows; anything not declared is refused. The check lives in one dispatcher, not in each handler.
4. **Importer.** Only `https://reports.glassbank.lab`, checked on the parsed URL (scheme, host, no credentials in the authority), before any request is made. In production, also block internal ranges at the network layer and require tokens for metadata services.
5. **Credentials.** Verify the HMAC over the payload with `timingSafeEqual` before reading any field, then check expiry and required fields.
6. **Logs.** Log an allowlist of safe configuration fields; secrets and policy never reach the log. Restrict who can read service logs.
7. **Approvals.** Normalize ids, keep only listed approvers, exclude the requester, and require two distinct people.
8. **Withdrawals.** Check and reserve in one synchronous step before the booking, and give the reservation back if booking fails. In a database, the same idea is an atomic conditional update or a row lock.

## Keeping it fixed

- Threat-model chains, not only findings: ask what each "medium" issue enables for the next step.
- Keep a regression test per link, as the lab does, plus tests that the legitimate flows still work.
- Review triage priorities with chains in mind: information exposure and weak tokens are often the first link of a serious incident.
