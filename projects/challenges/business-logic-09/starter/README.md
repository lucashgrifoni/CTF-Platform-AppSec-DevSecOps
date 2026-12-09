# Plans grant the features they sell

The lab SaaS sells three plans: `free`, `pro` and `enterprise`. `entitlements.cjs` decides whether an account may use a feature, and `required` lists the lowest plan each feature needs.

Two reports came in: a `pro` customer is using enterprise SSO, and an account whose pro trial ended last month still calls the API.

Edit `entitlements.cjs` so that `canUse(account, feature, now)` returns `true` only when:

- the account's plan is one of the three known plans and ranks at or above the feature's plan;
- the account `status` is `"active"`;
- a trial (`trialEndsAt` set) has not ended yet; after it ends the account counts as `free`.

Unknown features and unknown plans return `false`. Normal customers keep their features.

Validate your workspace with `ctf challenge validate business-logic-09`.
