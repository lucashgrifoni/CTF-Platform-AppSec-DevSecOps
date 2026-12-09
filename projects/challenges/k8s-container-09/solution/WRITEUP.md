# A scan gate that actually blocks

## Root cause

A threshold of ten criticals let nine through, the exceptions list was ignored, and a crashed scan with no results looked clean. The gate gave a green light that meant nothing.

## Fix and rationale

The reference blocks any critical and any fixable high, accepts exceptions only for the exact CVE and package and only until they expire, normalizes severity, and fails closed on an unreadable report. Highs without a fix pass because the team cannot act on them yet. They should still be tracked and revisited when a fix appears. Exceptions belong in version control with an owner and an expiry, so they are reviewed rather than forgotten.

## Regression checks

The lab checks one critical, a fixable high, an expired exception, an exception for another package, broken reports and lower-case severity (all blocked), then a clean report, an unfixed high and a valid exception (all pass).
