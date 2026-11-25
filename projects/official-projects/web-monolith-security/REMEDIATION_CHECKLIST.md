# Remediation checklist

What a fix in this domain should leave in place. Use it when you review your own fix.

- [ ] Database queries are parameterized; no SQL is built by joining strings with input.
- [ ] Output is encoded for its context (HTML, attribute, URL, JavaScript) by the template engine, with autoescaping on.
- [ ] Shell commands are avoided or run with an argument array and no shell; input never becomes part of a command line.
- [ ] File paths from users are resolved and checked to stay inside their base directory, including sibling directories that share its name.
- [ ] Archive extraction validates every entry's final path before writing.
- [ ] XML parsers disable external entities and DTD processing.
- [ ] Template engines never receive user input as template source.
- [ ] Each fix keeps the legitimate cases working, proven by a test next to the malicious ones.
