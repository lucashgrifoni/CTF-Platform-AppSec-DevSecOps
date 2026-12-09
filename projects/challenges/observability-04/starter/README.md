# Pages that mean something

The on-call engineer for the lab API got 140 pages last week and started muting the phone. During a real outage on Friday, nobody looked for 40 minutes.

`alert-rules.json` has three rules. Each rule has a `metric`, an `op` (`>` or `>=`), a `threshold`, `forMinutes` (how long the condition must hold before firing; 0 fires at once) and a `severity` (`page` or `ticket`). A rule fires once per episode and again only after it clears.

Tune the rules so that:

- a normal day (error rate about 0.2%, p95 latency about 220 ms, disk at 62%) pages nobody;
- a two-minute error blip and a three-minute latency bump during a deploy do not page;
- disk filling past 85% opens a **ticket**, not a page;
- a real outage (error rate 40% for 30 minutes) pages once, within its first 10 minutes;
- p95 latency above 1.5 seconds for 15 minutes pages.

The lab replays a simulated day minute by minute.

Validate your workspace with `ctf challenge validate observability-04`.
