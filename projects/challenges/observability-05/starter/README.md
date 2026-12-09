# Correlation IDs you can trust

`requestLog.cjs` wraps each request of the lab API: it picks a request ID, logs the start and end of the request, and lets the handler log with the same ID. It reuses the caller's `X-Request-Id` header when there is one, so a request can be followed across services.

During an incident, the team found a log line saying `payment approved for order 9999` that no service had written: an attacker put a newline in `X-Request-Id`.

Edit `requestLog.cjs` so that:

- each log entry is one JSON line with `requestId` and `message` (and a timestamp), so no input can start a new line;
- an incoming `X-Request-Id` is reused only if it is a string of 8 to 64 letters, digits or dashes; otherwise a new random ID is generated;
- requests without an ID get distinct IDs that cannot be guessed;
- the response header and every line of a request carry the same ID.

Validate your workspace with `ctf challenge validate observability-05`.
