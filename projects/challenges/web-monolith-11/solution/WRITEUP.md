# Embed only what the page needs

## Root cause

Serializing the full state put secrets in the HTML of every page: the session token (readable by any script on the page, defeating HttpOnly cookies), personal data, and server configuration that should never leave the server. `JSON.stringify` does not escape `</script>`, so a post title closed the script element and injected markup.

## Fix and rationale

The reference builds an explicit public view of the state and escapes `<`, `>`, `&`, U+2028 and U+2029 as `\u` sequences, which keeps the JSON valid and the values identical once parsed. Frameworks offer serializers for this (for example `serialize-javascript`), and server-only configuration should live where the renderer cannot reach it.

## Regression checks

The lab renders a page from a state with a session token, secrets, an email and a malicious post title, checks that none leak and the script cannot be broken out of, and runs the embedded script to confirm the public values arrive intact.
