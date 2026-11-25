# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- Which rule does the business rely on that the code never states: one coupon per order, one refund per payment?
- What happens when the same step is sent twice at the same moment?
- Can a user reach step three without passing step two, and does the server notice?
- Which values that decide money or access come from the client, and does the server recompute them?
- If someone abused this flow, which record would let you see it afterwards?

Missions with hints: `business-logic-02`.
