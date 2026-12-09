# One clock for the incident timeline

## Root cause

The function compared timestamps as text. A local time with an offset, an epoch number and an ISO string do not sort correctly against each other, so the timeline invented a sequence that never happened. In an investigation, a wrong order leads to wrong conclusions about cause and responsibility.

## Fix and rationale

The reference parses each source with its own format into UTC milliseconds, sorts numerically (with a fixed source order for exact ties), and returns ISO 8601 UTC strings. Systems should log in UTC with explicit offsets from the start, and clocks should be synchronized with NTP, because no parser can fix a skewed clock.

## Regression checks

The lab merges the three sources and checks the offset conversion, epoch against ISO ordering, the order of the last two events, that another session is excluded and that the full story comes out in order with UTC timestamps.
