# License decisions that read the expression

## Root cause

The check looked for allowed names as substrings. `MIT AND GPL-3.0-only` contains "MIT", so a strong copyleft obligation was accepted, and a missing license was allowed outright. A license expression is a small formula, and text search cannot evaluate it.

## Fix and rationale

The reference parses the SPDX expression (OR looser than AND, WITH tightest, parentheses), checks whole identifiers against the allow list, allows OR if either branch is acceptable, requires every branch of AND, accepts only known exceptions, and sends missing, unlicensed or malformed values to a person. Tools such as `license-checker`, ORT or GitHub's dependency review apply the same SPDX rules.

## Regression checks

The lab checks AND with GPL, substring look-alikes, missing and unlicensed values, an unknown exception and a malformed expression, then simple, OR, nested and WITH expressions that should pass.
