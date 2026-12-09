# Avatars that are only images

## Root cause

The check trusted the `Content-Type` header, which the client controls, so any content could be uploaded and served from the forum's origin. Keeping the client's file name allowed path traversal and dangerous extensions, and there was no size limit.

## Fix and rationale

The reference identifies the file by its magic bytes and accepts only PNG, JPEG and WebP, refuses SVG (an XML document that can carry script), caps the size at 2 MB, and stores the file under a random name with the extension of the detected type. Serving uploads from a separate domain with `Content-Disposition` and `X-Content-Type-Options: nosniff`, and re-encoding images, add further protection.

## Regression checks

The lab uploads HTML labelled as PNG, an SVG, a traversal name, a double extension, a 10 MB file and a script-shaped name, then real PNG and JPEG files and checks their stored names.
