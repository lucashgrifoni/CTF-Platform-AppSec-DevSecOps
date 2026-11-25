# Keep issue text out of shell source

## Root cause

GitHub Actions resolves expressions in a `run` block before the shell parses the resulting script. In the starter, an issue author's title and body become characters in that script. The double quotes visible in the workflow cannot protect a boundary that the author can change before parsing begins.

## Reference fix

The summary step maps the title and body expressions to `ISSUE_TITLE` and `ISSUE_BODY` in its environment. The script reads `"$ISSUE_TITLE"` and `"$ISSUE_BODY"` as the two arguments to a constant `printf` format. A quote or newline in a value is now part of an argument. The shell has already determined where that argument belongs. Double quotes preserve empty strings and prevent word splitting and pathname expansion.

The result still goes to `"$GITHUB_STEP_SUMMARY"`. A multiline body can occupy several physical lines. The label step still uses the issue number and the repository supplied by the runner. The reference scopes the two text fields to the only step that needs them.

## Keep it fixed

Review changes for three separate decisions. Keep expansions quoted, keep user text out of format strings, and avoid passing it to a second shell for evaluation. Keep `permissions` at the minimum the job needs, here `issues: write` for labelling. Before adding a third-party action, review its code, the inputs and token it receives, and pin the reviewed commit.

Run an Actions linter such as `actionlint` in CI on workflow changes. Keep regression cases for direct event expressions anywhere in a script, for unquoted arguments, and for a workflow that stops labelling or drops a summary field. This exercise checks the local configuration. Hosted runner access, label availability and how Markdown renders in the summary are outside the grade.
