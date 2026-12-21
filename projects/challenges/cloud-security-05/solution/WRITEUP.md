# Bucket CORS: wildcard origin with credentials

The bucket's CORS rule allowed every origin, every request header and DELETE, and it set `AllowCredentials` to true. Because the simulated service reflects the caller's origin when a rule matches, any website a signed-in user visited could send cookie-bearing requests to the bucket and read the answers. It could also delete avatars.

The reference keeps a single rule. It lists only `https://app.lab.test` as an exact origin, only `GET` and `PUT` as methods and only `Content-Type` as a request header. It keeps `AllowCredentials` true because the app sends cookies, and it shortens `MaxAgeSeconds`.

The lab evaluates preflights with the same matching rules as the briefing. A lookalike suffix origin, plain HTTP, the `null` origin, every method other than GET and PUT and every header other than `Content-Type` must be denied, and no origin entry may contain `*` or name another site. GET and PUT from the app with `Content-Type` must still be allowed with credentials. Origin reflection and the `AllowCredentials` field are simulator behaviour; real providers answer CORS in their own way, so check yours. Residual risk: CORS only controls what browsers let pages read. It does not authorize requests, so the bucket still needs its own access checks, and a cross-site script on the app origin would inherit this access.
