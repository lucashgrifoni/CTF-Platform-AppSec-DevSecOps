# Look up a directory member

The member directory card shows a person's ID and display name. `buildUserLookup(userId)` in `lookup.cjs` describes the query that the data layer runs: it returns `{ sql, params }`, and the data layer binds each entry of `params` to a `?` placeholder, in order.

Today the requested ID ends up inside the SQL text, and the query asks for every column of the user record.

Change `buildUserLookup` so that:

- the SQL text is the same for every requested ID, whatever characters the ID contains;
- the requested ID reaches the data layer exactly as it was received;
- the query returns only what the card shows: `id` and `display_name`, in that order;
- ordinary IDs, and IDs that contain an apostrophe, still find their member.

The lab never opens a database; it inspects the description your function returns.

Validate your workspace with `ctf challenge validate web-monolith-07`.
