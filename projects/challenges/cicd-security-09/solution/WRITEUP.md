# Same source, same bytes

## Root cause

The manifest included the build time, the user and absolute paths, and kept files in whatever order they were listed, so two honest builds of the same commit never matched. A verification that always fails is ignored, and then a tampered build would not stand out.

## Fix and rationale

The reference derives every timestamp from `SOURCE_DATE_EPOCH`, records paths relative to the project, drops the user, and sorts entries. Independent rebuilds then produce identical digests, so a mismatch means something changed. Real toolchains need the same treatment (archive timestamps and ordering, embedded build paths). The reproducible-builds.org guides list the usual sources of difference.

## Regression checks

The lab builds the same files at different times, on different machines, in a different order (same digest expected), then with a changed file (different digest) and checks the relative paths.
