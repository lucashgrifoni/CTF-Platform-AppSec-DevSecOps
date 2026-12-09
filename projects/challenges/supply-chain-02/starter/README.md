# Catch look-alike package names

Every pull request that adds a dependency goes through `flagTyposquats(dependencies, popular)` in `typosquat.cjs`. `popular` is the list of packages the team trusts. Today the check only knows three old malicious names, so `expresss` went through review last week.

Edit `typosquat.cjs` so it returns `{ name, lookalike }` for every dependency that imitates a trusted package:

- one extra, missing, changed or swapped character (`expresss`, `lodahs`), for trusted names of five characters or more;
- digits that look like letters (`cha1k`, `c0mmander`);
- different separators or scope marks (`react_dom`, `reactdom`, `@types-node`).

Trusted packages themselves are never flagged, and neither are unrelated names such as `zod`, `express-rate-limit` or the team's own `@labcorp/billing-core`. The lab supplies its own trusted list.

Validate your workspace with `ctf challenge validate supply-chain-02`.
