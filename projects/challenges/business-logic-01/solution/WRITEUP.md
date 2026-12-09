# One balance, one spend

## Root cause

`withdraw()` read the balance, awaited, and then wrote `current - cents`. Two calls that start together both read 100, both pass the check, and both write 20: the customer spends 160 cents from a 100-cent balance. This is a time-of-check to time-of-use race. The same function also accepted negative amounts, which add money.

## Fix and rationale

The reference keeps a promise queue per account, so the read-check-write of one withdrawal finishes before the next starts on that account. Other accounts keep their own queues and run in parallel. Amounts must be positive safe integers. With a real database the same guarantee comes from a conditional update (`UPDATE ... SET balance = balance - $1 WHERE id = $2 AND balance >= $1`), a row lock, or serializable transactions, plus an idempotency key per purchase. An in-process queue alone does not protect several server instances.

## Regression checks

The lab fires two and five simultaneous withdrawals against an asynchronous store and checks how many succeed and the final balance. It also checks negative, fractional and non-numeric amounts, sequential withdrawals, and parallel withdrawals on different accounts.
