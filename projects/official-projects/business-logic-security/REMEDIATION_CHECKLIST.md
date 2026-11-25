# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Business rules (limits, one-time use, ordering of steps) are written down and enforced on the server.
- [ ] Prices, totals, discounts and entitlements are recomputed on the server from trusted data.
- [ ] Operations that move money or stock are idempotent and safe under concurrent requests.
- [ ] Multi-step flows record which steps were completed and refuse to skip ahead.
- [ ] Sensitive administrative actions need a second person or an extra confirmation and are logged.
- [ ] Abuse cases have negative tests next to the happy-path tests.
- [ ] The events needed to spot abuse (refunds, coupon use, failed attempts) are logged with enough context.
