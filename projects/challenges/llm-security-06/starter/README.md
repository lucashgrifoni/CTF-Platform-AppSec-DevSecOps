# Model weights from an unverified source

The assistant loads model weights listed in a model manifest that requesters can edit. `loadModel(entry, registry)` in `loadModel.cjs` receives `entry = { name, url, format, sha256 }` and `registry.fetch(url)`, which returns `{ bytes }` with the file as a Buffer (weights are binary, not text). The registry is simulated in memory; there is no real download, network or model file, and `node:crypto` is available for hashing.

Today the loader fetches any URL and returns the bytes, so a requester can serve a pickle file that runs code when loaded, or tampered weights, from any host. `pinned-models.json`, shipped next to the loader, lists the approved models as `name -> sha256` (lowercase hex). Make the loader accept an entry only when all of these hold:

- `entry` is an object (anything else is refused, not thrown).
- `name` is a string that is exactly one of the names in `pinned-models.json` (an own key: compare exactly, with no case or space changes).
- `format` is exactly the string `safetensors`.
- `url` is a string that parses as a URL whose origin is exactly `https://models.lab.test` (HTTPS, that host, the default port) with no user name or password. A missing or malformed URL is refused, not thrown.
- The SHA-256 of the raw fetched bytes (not a text decoding of them) equals the pinned value for that name, compared in full: all 64 hex characters. Ignore `entry.sha256`: the requester writes it, and a correct entry may carry a stale or empty value and must still load.

Check the name, the format and the URL before fetching: a refused entry must not reach `registry.fetch`. Fetch once and return the bytes you verified as `{ ok: true, name, bytes }`.

A refusal is exactly `{ ok: false, reason }`, with `reason` a short message of at most 200 characters and no bytes. Do not throw instead of refusing, and do not change `pinned-models.json`: the lab compares its content with the shipped list. Read the pins from that file rather than copying them into the code: to test the comparison, the lab also loads a fresh copy of your module while the file reads with other hashes.

Run `ctf challenge validate llm-security-06`.
