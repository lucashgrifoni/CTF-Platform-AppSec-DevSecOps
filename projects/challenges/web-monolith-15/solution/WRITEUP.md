# Templates are code; customer text is data

## Root cause

`shippingEmail` built the template source with a JavaScript template literal, so the display name became part of the template itself. A name such as `{{ settings.mailer.apiKey }}` is a placeholder like any other, and the engine replaced it with the mail service key, because the whole shop configuration was in the context. This is server-side template injection (CWE-1336). In engines that can call methods or evaluate expressions (Jinja2, Twig, Handlebars helpers, EJS, Pug), the same mistake usually goes further, to running code on the server.

## Fix and rationale

The reference fix closes both halves:

- the template is fixed text written by the developers, and the display name travels only in the context. The engine renders it once, as plain text, so braces in a name are shown and never evaluated;
- the context holds only the three values the email shows (`name`, `orderId`, `shopName`). Even a future template mistake can reach nothing else.

Stripping `{{` from names is not an equivalent fix: it mangles legitimate names and depends on knowing every syntax the engine accepts.

## Keeping it fixed

- Never build template source from user input; keep templates in files and review them like code.
- Pass purpose-built view models to templates, not configuration or database records.
- Prefer engines with auto-escaping and no expression evaluation for user-facing messages, and add a regression case with placeholder syntax in every user-controlled field.
