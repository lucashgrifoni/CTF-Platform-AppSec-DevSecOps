# Limit what the checkout job can do

## Root cause

The build receives write permissions that its checkout step never uses. One build message also sends a credential expression to the log.

## Fix and rationale

Give the workflow `contents: read` and keep only the ordinary progress messages. Checkout can still read the repository. The token cannot write repository contents, edit issues or publish packages under this permission map. Removing the credential from the output command keeps its value out of that message.

## Regression checks

Run the offline grader after changing job permissions or build logging. It inspects the workflow and direct credential references in output commands. It also checks that a checkout and a build step can still use read access. The lab never starts the workflow.
