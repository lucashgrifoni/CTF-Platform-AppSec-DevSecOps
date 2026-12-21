# Presigned download URL: lifetime and scope

The simulated presigner issued a link for any key the caller named, with no comparison between the key's owner segment and the caller. It defaulted to any method, so the same link could overwrite or delete the object, and it stayed valid for seven days. Anyone holding one leaked link, or any user who changed the key, could reach another customer's invoices.

The reference checks the user ID against `^u-\d+$` first, so it cannot carry separators or parent segments. It then requires the key to start with `invoices/<userId>/` and the rest to be one plain file name without `..`, slashes or backslashes. Only `GET` is accepted, and the expiry is computed from the `now` argument plus 300 seconds. Refusals return a reason and no key or expiry.

The lab cases ask for another user's invoice, a user whose ID is a prefix of another's, traversal and malformed keys, a crafted or missing user ID and non-GET methods, and each must be refused. A legitimate request must still return a `GET` link for the same key that expires within 15 minutes of `now`. Residual risk: a valid link is still a bearer token for its lifetime, so it should not be logged or shared, and a real service would also sign it and audit its use.
