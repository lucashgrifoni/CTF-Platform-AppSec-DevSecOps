# Keep secrets out of the logs

The lab API logs one JSON line per request with `formatLog(event)` from `logger.cjs`. A log review found passwords, bearer tokens and card numbers in the log platform, which many more people can read than the production database.

Edit `logger.cjs` so the line it returns never contains:

- values of sensitive fields such as `password`, `token`, `refresh_token`, `api_key`, `authorization`, `cookie` or `card_number`, at any depth of the event;
- bearer or basic credentials, `token=` style query parameters or card numbers inside text fields such as `message` or `url`.

Everything else must stay readable: the line is still JSON, and fields like `route`, `status`, `durationMs`, `userId`, `message` text and `user-agent` keep their values. The values in the lab are fictional.

Validate your workspace with `ctf challenge validate observability-01`.
