# One clock for the incident timeline

During an investigation, `timeline(sources, session)` in `timeline.cjs` merges three logs for one session: the VPN (local time with an offset, like `2026-12-09 11:02:13 -03:00`), the application (epoch milliseconds, UTC) and the database (ISO 8601 in UTC). The timeline it produced put the database `DROP TABLE` before the attacker even connected, and the team almost dismissed the session.

The function sorts the raw strings, so different formats and time zones end up in nonsense order. Edit `timeline.cjs` so that:

- every event's time is converted to the same clock before sorting;
- each returned entry has `at` as a UTC ISO 8601 string (`2026-12-09T14:02:13.000Z`), plus `source` and `action`;
- only events of the requested session are included, in time order.

Validate your workspace with `ctf challenge validate observability-10`.
