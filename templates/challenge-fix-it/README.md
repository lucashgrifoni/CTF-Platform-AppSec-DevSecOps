# Fix-it mission template

Copy this package to `projects/challenges/<id>/` or use `ctf templates generate`.
Set the ID, project and title in `challenge.json` and register matching metadata in the master matrix.

| Path | Purpose |
| --- | --- |
| `challenge.json` | Mission metadata and validator entry point. |
| `starter/` | Runnable code and the player's briefing in `README.md`. |
| `validator/` | Package validator for the workspace artifact. |
| `lab-tests/run.js` | Offline behavioral checks on the player's code. |
| `hints/1.md`, `2.md`, `3.md` | Three free questions, from gentle to specific. |
| `solution/fixed/` | Reference files at the same relative paths as the starter. |
| `solution/WRITEUP.md` | Explanation unlocked by the CLI after this player's latest validation passes. |

Keep the exercise lab-only and deterministic. Use fictional values and local files.
Tag at least three invalid-input cases as `malicious` and one valid-input case as
`legitimate` in the `LabTestRunResult`. The starter should fail validation and the
reference overlay should pass.

The optional note example in `hunt/harness.js` reads `note.json` and answers a
single lookup word from `solution/reference-input.txt`. The fixed data makes the
note private. The default score exercise does not enable discovery. To enable it, add `"hunt": { "harness": "hunt/harness.js", "referenceInput": "solution/reference-input.txt" }`
to `challenge.json`; see [the discovery contract](../../docs/LAB_TESTS.md#discovery-contract).
