# Run exactly the image that was approved

## Root cause

Tags are pointers that can be moved. `:latest`, a missing tag (which means `:latest`) and a minor-version tag all let new content run without a new deployment. A compromised registry account, or an accidental push, changes production on the next restart, and different replicas can run different code.

## Fix and rationale

The reference pins all three images with `@sha256:` digests from the release record, keeping the tag only for readability. The runtime pulls by digest, so the content is fixed and matches what was scanned. Admission policies (for example Kyverno or Gatekeeper) can require digests, and signature verification can prove the digest came from the build pipeline.

## Regression checks

The lab checks each container, including the init container and the sidecar, against the approved digest for its repository, and that the deployment keeps its three containers.
