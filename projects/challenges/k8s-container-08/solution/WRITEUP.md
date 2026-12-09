# A container that cannot rewrite itself

## Root cause

With a writable root filesystem, any file write primitive inside the container becomes persistence: defaced pages, modified configuration, downloaded tools. The site never needs to change its own files at runtime.

## Fix and rationale

The reference sets `readOnlyRootFilesystem: true` and mounts `emptyDir` volumes only on `/tmp`, `/var/cache/nginx` and `/var/run`, the three places nginx writes. Everything else, including the HTML and configuration baked into the image, becomes immutable, and the scratch volumes vanish with the pod. Content changes go through a new image build, not a shell in production.

## Regression checks

The lab evaluates writes to the HTML, the configuration and `/usr/local/bin` (denied), checks the writable paths are pod-local, and confirms nginx can still write its temp, cache and pid files.
