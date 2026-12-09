# Merge AI fixes on evidence, not on claims

## Root cause

The gate trusted the model's statement. Models optimize for producing something that looks done, which includes deleting failing tests, skipping them or changing unrelated files, and they can be wrong about whether the vulnerability is gone.

## Fix and rationale

The reference decides only on facts measured by the pipeline: a regression test that reproduces the exploit (fails before, passes after), a full test run with no losses, no deleted or skipped tests, changes confined to the expected files and lint passing. This matches the verification required for any security fix, whoever wrote it, and keeps a person reviewing the diff.

## Regression checks

The lab feeds reports where the exploit still works, the test never reproduced it, tests were deleted or skipped, other tests broke, files outside scope changed or lint failed (all refused), then a verified patch, with and without the model claiming success.
