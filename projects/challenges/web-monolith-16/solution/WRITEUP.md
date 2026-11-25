# Invoices do not need a DTD

## Root cause

The import called the reader with `allowDoctype: true` and `resolveEntities: true`. XML lets a document declare its own entities in a DOCTYPE, and a `SYSTEM` entity names a file or URL whose content is pasted in where the entity is used. A supplier could therefore write `<!ENTITY xxe SYSTEM "file:///etc/lab/db-password">` and `<supplier>&xxe;</supplier>`, and the server's own file came back as the supplier name. That is XML external entity injection (XXE, CWE-611). Nested internal entities cause the related "billion laughs" problem: a few hundred bytes expand into a huge value (CWE-776).

## Fix and rationale

The reference fix calls the reader with `allowDoctype: false` and `resolveEntities: false`, and turns the reader's error into `{ ok: false, error }`. Invoices have no use for a DTD, so any document that declares one is refused, and custom entities are never expanded. The five predefined escapes and numeric character references are part of XML itself, not of a DTD, so ordinary invoices still read correctly.

Real parsers have equivalent switches, for example `disallow-doctype-decl` and disabled external entities in Java, `resolve_entities=False` and `no_network=True` in lxml, or `defusedxml` in Python. Many are safe by default today, but not all, and old configurations linger.

## Keeping it fixed

- Set the parser options explicitly in one shared helper, instead of relying on library defaults.
- Keep regression cases for external, relative and nested entities.
- Prefer JSON for new integrations when there is no need for XML features.
