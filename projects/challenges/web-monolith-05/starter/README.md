# A transfer only the bank's own form can make

`handleTransfer(req, transfer)` in `transfer.cjs` moves money for the lab bank's server-rendered pages. It accepts GET (so a hidden image on any web page moves money), honors a `_method` override, and never checks a CSRF token or where the request came from.

Edit `transfer.cjs` so money moves only when:

- the request is a real `POST` (no GET, no `_method` override);
- `Origin` is `https://bank.lab.test`, or, when the browser sent no `Origin`, the `Referer` is on that origin (neither header means refuse);
- `body.csrfToken` equals `session.csrf`, compared in constant time;
- `amountCents` is a positive whole number and `to` is a string.

Refusals return 403, 405 or 400 and call no transfer. The token in the lab is fictional.

Validate your workspace with `ctf challenge validate web-monolith-05`.
