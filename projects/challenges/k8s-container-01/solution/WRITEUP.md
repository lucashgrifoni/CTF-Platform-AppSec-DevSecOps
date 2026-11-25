# Run the lab container with limited privileges

## Root cause

The starter requests privileged execution and sets no requirement for a non-root identity. The sleep command needs neither root nor additional privileges.

## Fix and rationale

Set the app container to run as numeric user 1000 and require a non-root user. Turn off privileged mode and privilege escalation on that container. The process can still start its sleep command, while the security context limits its initial identity and what it can gain later.

## Regression checks

Keep cases for UID zero, a privilege increase and privileged mode. Check that the Deployment still requests an app replica with its image and command and that its security context admits a non-root process. These checks read the manifest locally.
