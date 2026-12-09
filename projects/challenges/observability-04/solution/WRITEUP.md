# Pages that mean something

## Root cause

The rules paged on any error, any latency above 300 ms and a half-full disk, with no duration. Most pages described normal noise, so people learned to ignore them, and the real outage was lost among them. Alert fatigue is a security problem too: detections drown the same way.

## Fix and rationale

The reference pages on a 5% error rate held for 5 minutes and on 1.5-second latency held for 10, close to what users feel, and turns disk usage into a ticket at 85% for 15 minutes. Every page should be actionable, tied to a symptom users notice, and have a runbook. SLO-based burn-rate alerts are the next step.

## Regression checks

The lab replays a quiet day, an error blip, a deploy latency bump and a filling disk (no pages), then an outage (one page within ten minutes) and sustained high latency (one page).
