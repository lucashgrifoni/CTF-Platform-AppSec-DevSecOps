# Signals that catch real fraud

`signals(attempt, account, history)` in `fraudSignals.cjs` returns the fraud signals for one payment attempt. The risk team reviews every attempt with a signal. Today the only signal is an amount above 1,000 euros, and last month's losses came from card testing and brand-new accounts.

Edit `fraudSignals.cjs` so it returns these signal names (amounts in cents, times in ms):

- `card-testing`: at least 5 **declined** attempts in the last 10 minutes from the same account, or from the same IP;
- `velocity`: an account younger than 7 days with at least 3 **approved** attempts in the last hour;
- `geo-mismatch`: `billingCountry` differs from `ipCountry`;
- `high-amount`: more than 100,000 cents, or more than 50,000 cents for an account younger than 7 days.

`history` holds earlier attempts only. Ordinary orders from established customers raise nothing.

Validate your workspace with `ctf challenge validate business-logic-06`.
