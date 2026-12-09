# Catch look-alike package names

## Root cause

The check compared new dependencies with a fixed list of three known malicious names. Attackers publish new look-alikes every day, so a list of past attacks catches none of the next ones.

## Fix and rationale

The reference compares each new name with the trusted list in two ways. A normalized skeleton removes case, separators and scope marks and maps look-alike digits to letters, which catches `cha1k`, `react_dom` and `@types-node`. An edit distance that counts a swap as one edit catches `expresss` and `lodahs`, but only for trusted names of five characters or more, because short names are naturally one edit apart (`zod` and `nod`). Trusted names are skipped first, so `preact` is not flagged for being one letter from `react`.

## Regression checks

The lab checks an extra letter, a swap, digits, separators and a scope squat, then checks that the trusted list and unrelated names produce no flags. Review tools should block a flagged name until a person approves it, and the lockfile should pin exact versions.
