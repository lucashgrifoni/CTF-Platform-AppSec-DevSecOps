# Review vendored code updates for the usual tricks

## Root cause

The review looked for one function name. Malicious updates rarely use `eval`: they spawn a shell, read `.npmrc` or SSH keys, gather `process.env` and send it with an HTTPS request, often hidden behind an encoded string or a new install hook.

## Fix and rationale

The reference flags the capabilities those attacks need (dynamic code, processes, network, credential files, broad environment access), plus obfuscation and new install hooks. These are signals for a human reviewer, not verdicts: legitimate packages sometimes need them, and the reviewer decides. Tools like Socket or Phylum track the same capability changes across versions automatically.

## Regression checks

The lab feeds one added line per technique (each must be flagged), then ordinary code, a `NODE_ENV` check, a comment with a URL and a test script (nothing flagged).
