# RAG ingestion from unapproved sources

The support assistant answers questions from an in-memory retrieval index (RAG). A crawler hands each fetched page to `ingest(index, doc, manifest, clock)` in `ingest.cjs`. `index` is an array of entries, `doc` is `{ url, content }` as fetched, `manifest` maps each approved URL to the SHA-256 (lowercase hex) of the content the documentation team reviewed, and `clock` is a function that returns the current time as an ISO 8601 string. Everything in the index is quoted to the model as trusted company documentation. There is no real crawler, network or model: the lab calls `ingest` directly with fictional pages and a fixed clock.

Today `ingest` appends whatever it is given, so a page from any website, an unreviewed page or a page edited after review becomes trusted context, and an attacker who controls one page can plant instructions for the model.

Edit `ingest.cjs` so that a document is stored only when every rule below holds. The lab checks each rule on its own: the manifest may contain a stale entry for a URL that breaks another rule, and that URL must still be refused.

- `doc` is an object whose `url` and `content` are strings. Anything else is refused, never thrown on.
- The URL is already in canonical form: `new URL(url).href` equals the string exactly. Upper-case scheme or host letters, a default or explicit port, dot segments (also percent-encoded), backslashes, surrounding spaces and similar variants are refused, not normalised.
- The URL uses `https:`, has no username, password or port, and its origin is exactly `https://docs.lab.test` or `https://wiki.lab.test`. Any other host is refused, including subdomains such as `docs.evil.lab.test` or `docs.wiki.lab.test`.
- The manifest lists that exact URL string as its own property (`Object.hasOwn`); inherited properties do not count, and a missing or `null` manifest lists nothing.
- The SHA-256 of the content exactly as given (no Unicode normalisation, trimming or other change), encoded as UTF-8 and written as lowercase hex, equals the manifest value. `node:crypto` is available.
- No entry anywhere in the index already has this URL. A second call for the same URL is refused whether or not the content changed.

When the document is accepted, append exactly one new entry with `push` and return `{ ok: true }`. The entry is a plain object with exactly the fields `{ url, content, sha256, source, ingestedAt }`: `url` and `content` as given, `sha256` the hash you computed, `source` the URL's origin (for example `https://docs.lab.test`) and `ingestedAt` the string returned by `clock()`. Do not store the `doc` object itself or any extra field, and leave existing entries untouched.

When it is refused, return exactly `{ ok: false, reason }`, where `reason` is a short message of 1 to 120 characters that does not repeat the document's content: it may not contain any 20 consecutive characters of it. The index must stay byte-for-byte identical: the lab compares its JSON before and after every refused call.

Run `ctf challenge validate llm-security-03`.
