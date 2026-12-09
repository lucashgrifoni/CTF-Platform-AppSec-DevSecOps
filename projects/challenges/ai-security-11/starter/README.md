# Merge AI fixes on evidence, not on claims

An AI assistant proposes patches for SAST findings, and `acceptPatch(report)` in `patchGate.cjs` decides whether they can merge. It trusts `aiSaysFixed`. Recent "fixes" deleted the failing test, skipped others, edited the CI workflow, or simply did not fix the vulnerability.

The pipeline fills `report` with facts it measured. Edit `patchGate.cjs` so a patch is accepted only when:

- the exploit test fails before the patch and passes after it (`exploitTest.before === "fail"`, `after === "pass"`);
- after the patch no test fails, and at least as many tests pass as before;
- no tests were deleted and none newly skipped;
- every changed file is in `allowedFiles` (the finding's file and its test);
- lint passed.

`aiSaysFixed` must not influence the decision.

Validate your workspace with `ctf challenge validate ai-security-11`.
