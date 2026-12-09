# Access logs without credentials or customer data

## Root cause

The logger serialized the whole exchange. Credentials travel in headers, query strings and login bodies; responses carry customer data. Copying them into logs spreads them to everyone and everything that can read the log platform, and unbounded bodies let a single request exhaust storage.

## Fix and rationale

The reference logs an allowlist of headers, redacts known secret query parameters, drops bodies on routes that handle credentials or payments, truncates the rest to 1 KB and never logs responses. An allowlist fails safe: a new header with a token is not logged until someone decides it should be. Debugging needs are met with request IDs and structured events, not raw payloads.

## Regression checks

The lab logs a login, authorization and cookie headers, a token in the query, a response with personal data, a payment and a 1 MB body, checking that no secret or customer value appears and the entry stays small, then checks that useful fields remain.
