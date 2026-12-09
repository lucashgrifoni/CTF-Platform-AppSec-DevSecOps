# Encode for the context, not once for all

`renderProfile(profile)` in `profileCard.cjs` builds a forum profile card from four user-controlled values. It escapes `<` and `>` in two places and nothing elsewhere. A bug-bounty report showed four separate XSS payloads: one in the `theme` attribute, a `javascript:` website, and two through the display name inside the `<script>` block.

Edit `profileCard.cjs` so that:

- text inside elements and every quoted attribute is HTML-encoded (`& < > " '`);
- the website link only accepts `http:` and `https:` URLs (anything else becomes `#`);
- the display name inside the script becomes a safe JavaScript string literal that cannot close the string or the `<script>` element;
- the theme is one of `light`, `dark`, `amber` (otherwise `light`).

A normal profile, including `&` and accented characters, still renders correctly.

Validate your workspace with `ctf challenge validate web-monolith-02`.
