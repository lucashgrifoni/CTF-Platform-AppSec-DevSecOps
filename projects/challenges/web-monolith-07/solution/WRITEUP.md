# Keep the requested ID out of the SQL text

## Root cause

`buildUserLookup` places the requested ID inside a quoted SQL literal. Any quote, delimiter or comment marker in the ID changes where the literal ends, so the input can change the meaning of the statement. Even an honest ID such as `O'Brien` breaks the query. The statement also asks for every column, although the card shows only two.

## Fix and rationale

Return a fixed statement with a `?` placeholder and pass the ID in `params`:

- the SQL text is now identical for every request, so no input can alter its structure;
- the data layer sends the ID as a value, never as SQL, and keeps it exactly as received;
- selecting `id, display_name` limits the data a single flaw could expose.

Escaping quotes by hand is not an equivalent fix: it depends on the database dialect and on every caller remembering to do it. Least privilege also belongs to the database account (read-only grants on the tables the feature needs), which this offline lab does not model.

## Keeping it fixed

- Keep a regression test that feeds quotes, delimiters and comment markers, and asserts that the SQL text does not change and the value arrives in `params`.
- Keep the apostrophe case as a legitimate input, so a fix that rejects unusual IDs fails.
- Add a code-review or static-analysis rule that flags template literals or string concatenation reaching a query call.
