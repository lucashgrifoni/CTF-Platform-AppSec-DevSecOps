# Less noise without less scanning

The SAST step used to block every pull request on findings in deliberately vulnerable test fixtures and minified vendor files. To make it quiet, someone edited `sast-config.json`: it now excludes `src/**` (all application code) and disables the SQL injection and eval rules. The build is green and the scanner checks nothing that matters.

`sast-config.json` has `failOn` (severities that block), `exclude` (globs: `**` any depth, `*` within one segment) and `disabledRules`. Edit it so that:

- application code under `src/` is scanned and `ERROR` findings there block the merge;
- only `test/fixtures/**`, `vendor/**` and minified files are excluded;
- no security rule is disabled (disabling a `.style.` rule is fine);
- warnings and style findings do not block.

The lab replays a list of findings through your configuration.

Validate your workspace with `ctf challenge validate cicd-security-06`.
