# Signals that catch real fraud

## Root cause

A single amount threshold only sees the last step of fraud. Card testers use tiny amounts, many declines and throwaway accounts, and new accounts are where most stolen cards are cashed out. None of that crossed the 1,000-euro line.

## Fix and rationale

The reference looks at the recent history around each attempt: declines per account and per IP in ten minutes, approved orders per new account in an hour, a billing and IP country mismatch, and a lower amount threshold for accounts younger than a week. Signals are names, not verdicts: they route an order to review and should be logged with the attempt so analysts can tune thresholds against real outcomes.

## Regression checks

The lab raises card testing per account and per IP, velocity, geo mismatch and a large new-account order, then checks that ordinary orders, old declines and a large order from a loyal customer raise nothing.
