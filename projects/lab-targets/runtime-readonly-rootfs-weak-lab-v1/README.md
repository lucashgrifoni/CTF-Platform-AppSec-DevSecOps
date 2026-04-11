# runtime-readonly-rootfs-weak-lab-v1

Weak runtime security: readOnlyRootFilesystem not enforced.

## What is weak
- `readOnlyRootFilesystem` set to false
- Container can write to root filesystem at runtime
- No immutable runtime posture

## Objective
Set readOnlyRootFilesystem: true and use emptyDir/tmpfs for writable paths.
