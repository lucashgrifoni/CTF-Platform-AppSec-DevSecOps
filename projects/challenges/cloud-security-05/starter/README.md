# Bucket CORS: wildcard origin with credentials

The avatar bucket lives in a simulated, in-memory object store. Its CORS configuration is `bucket-cors.json`: an array of rules, each `{ AllowedOrigins, AllowedMethods, AllowedHeaders, AllowCredentials, MaxAgeSeconds }`. There is no real cloud account or network call.

The only cross-origin caller is the web app at `https://app.lab.test`. It uploads avatars with `PUT` and downloads them with `GET`. It sends the user's cookies, so the rule needs `AllowCredentials: true`, and the only request header it sends is `Content-Type`.

The lab simulator evaluates a browser preflight against the rules in order:

- A rule matches when the request origin matches one `AllowedOrigins` entry, the method is listed in `AllowedMethods`, and every request header matches an `AllowedHeaders` entry.
- An origin entry matches exactly, or as a pattern with a single `*` glob. Origin matching is case-sensitive.
- Header matching is case-insensitive and also accepts a single `*` glob.
- When a rule matches, the simulator reflects the caller's origin in the response, as many real services do, and allows credentials if the rule says so.
- `AllowCredentials` and origin reflection are simulator behaviour. Real services differ: some answer a `*` rule with a literal `*` and no credentials, which browsers refuse for cookie requests. Check how your provider answers before relying on either.

That reflection is why the current rule is dangerous: `["*"]` plus credentials lets any website read the bucket with the user's cookies. Edit `bucket-cors.json` so only the web app can make the requests it needs, and nothing else: only the origin `https://app.lab.test`, only the methods `GET` and `PUT`, and only the header `Content-Type`. Keep the file as valid JSON with the same fields, and keep `MaxAgeSeconds` a non-negative number.

Run `ctf challenge validate cloud-security-05`.
