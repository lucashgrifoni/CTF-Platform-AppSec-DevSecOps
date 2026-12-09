# Embed only what the page needs

The lab app renders pages on the server and embeds the initial state for the client with `window.__INITIAL_STATE__ = JSON.stringify(state)` in `ssr.cjs`. The whole state goes in: the user's session token and email, a server config object with a payment secret and the database URL, and user-written post titles. One post titled `</script><script>...` ran its own script for everyone who opened the feed.

Edit `ssr.cjs` so that:

- only `user.id`, `user.displayName`, `user.avatarUrl` and, for each feed post, `id`, `title` and `author` are embedded;
- the JSON is escaped so `<`, `>` and `&` (and the line separators U+2028 and U+2029) cannot end the script element, while the client still reads the same values.

The secrets in the lab are fictional.

Validate your workspace with `ctf challenge validate web-monolith-11`.
