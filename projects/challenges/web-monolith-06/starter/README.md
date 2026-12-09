# Avatars that are only images

`acceptUpload(file)` in `upload.cjs` stores forum avatars under `/uploads`, which is served from the same origin as the forum. It checks only the `Content-Type` the browser sent and keeps the client's file name. A tester uploaded an HTML page labelled `image/png` (stored XSS on the forum's origin) and another file named `../../app/views/index.ejs`.

Edit `upload.cjs` so that:

- the file is accepted only if its **bytes** start like a PNG, JPEG or WebP image (no SVG);
- it is at most 2 MB;
- it is stored as `/uploads/<random-id>.<png|jpg|webp>`, with the extension from the detected type, never from the client's name.

The browser's `type` and `name` may be ignored.

Validate your workspace with `ctf challenge validate web-monolith-06`.
