# One balance, one spend

The lab shop's wallet ledger (`ledger.cjs`) checks the balance and then writes the new balance. The store (`store.cjs`) behaves like a remote database: every read and write is asynchronous.

Support reported a customer with 100 cents who bought two 80-cent items at the same moment, and both purchases went through.

Edit `ledger.cjs` so that:

- simultaneous withdrawals from one account can never spend more than its balance;
- a withdrawal must be a positive integer number of cents;
- withdrawals on different accounts do not wait for each other more than needed, and sequential withdrawals keep working.

Do not edit `store.cjs`: the lab uses its own copy, and in production the store is a shared database.

Validate your workspace with `ctf challenge validate business-logic-01`.
