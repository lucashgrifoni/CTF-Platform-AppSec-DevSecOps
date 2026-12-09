# Less noise without less scanning

## Root cause

The noise came from intentionally vulnerable fixtures and vendored minified code, but the fix excluded all application code and disabled the two rules that mattered most. The gate went green by not looking.

## Fix and rationale

The reference excludes exactly the noisy paths (fixtures, vendor, minified files), keeps every security rule enabled, and blocks on `ERROR` only, so warnings stay informative. Specific suppressions (an inline comment with a reason, or a baseline for existing findings) are better than broad exclusions, because each one is visible and reviewable.

## Regression checks

The lab replays findings through the configuration: application SQL injection, eval and open redirect must block, `src/` must be scanned and no security rule disabled, while fixtures, vendor files and style or warning findings must not block.
