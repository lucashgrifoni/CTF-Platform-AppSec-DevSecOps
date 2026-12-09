# License decisions that read the expression

`decide(license)` in `licensePolicy.cjs` gates new dependencies: `"allow"`, `"deny"` or `"review"`. Legal found a package licensed `MIT AND GPL-3.0-only` in the product: the check saw "MIT" inside the text and allowed it.

The license is an SPDX expression. Edit `licensePolicy.cjs` so that:

- the allow list is `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC` and `0BSD`, matched as whole identifiers;
- `A OR B` is allowed when either side is allowed (we may choose); `A AND B` only when both are; parentheses group as usual;
- `X WITH exception` is allowed only if `X` is allowed and the exception is `LLVM-exception`;
- a missing license, `UNLICENSED`, `SEE LICENSE IN ...` or a malformed expression returns `"review"`;
- anything else returns `"deny"`.

Validate your workspace with `ctf challenge validate supply-chain-09`.
