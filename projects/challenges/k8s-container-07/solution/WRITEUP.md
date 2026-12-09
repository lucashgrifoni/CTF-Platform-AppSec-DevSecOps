# Database password as a file, not an environment variable

## Root cause

Environment variables are inherited by every child process, appear in `/proc/<pid>/environ`, are often printed by crash handlers and debug pages, and `envFrom` imported every key of the Secret, including an admin token the API never uses.

## Fix and rationale

The reference mounts the Secret as a volume with `items` limited to `db-password`, `defaultMode: 0400` and `readOnly: true`, and sets `DB_PASSWORD_FILE` to the mounted path. The value never enters the environment, only one key is exposed, and a mounted Secret is updated in place when it is rotated (an environment variable needs a restart). Secrets should also be encrypted at rest in etcd and readable only by the service account that needs them.

## Regression checks

The lab checks for `secretKeyRef` and `secretRef` in any container, extra keys, group or world readable modes and writable mounts, and that the API's `DB_PASSWORD_FILE` points to the mounted `db-password` file.
