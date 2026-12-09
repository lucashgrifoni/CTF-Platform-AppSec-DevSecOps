# Encode for the context, not once for all

## Root cause

Escaping `<` and `>` protects only element text. Inside an attribute, a `"` ends the value and lets an event handler in. In an `href`, a `javascript:` URL runs code. Inside a script block, a quote ends the JavaScript string and `</script>` ends the element, both regardless of HTML escaping.

## Fix and rationale

The reference encodes per context: full HTML encoding for text and attributes, a URL scheme allowlist for links, `JSON.stringify` plus escaping of `<`, `>` and `&` for the script context, and an allowlist for the theme. Templating engines with auto-escaping (and contextual escaping for URLs and scripts) do this by default, and a Content Security Policy limits the damage when something slips through.

## Regression checks

The lab injects through the attribute, the link, the script element, the JavaScript string and the bio, checking the markup structure, then renders a normal profile with `&` and accents.
