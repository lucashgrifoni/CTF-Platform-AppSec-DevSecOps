# Limit the verification job to reading source

## Root cause

The permission map was copied from a more capable job. It authorizes changes to source, packages and workflow runs, plus issuance of an identity token. None of those operations helps verify a revision.

## Fix and rationale

Keep `contents` at `read` and remove the other grants. The lab's map denies omitted scopes and treats write as including read. Removing the whole map would also stop the one operation the verifier needs.

## Regression checks

Evaluate the four unwanted write requests and a source read whenever the job changes. Check for unrelated scopes too, including read grants. These tests grade the supplied effective map and do not resolve inherited settings from a hosted CI service.
