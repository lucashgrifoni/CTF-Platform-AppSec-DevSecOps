# Run exactly the image that was approved

The release process scans each image and records its digest. But `deployment.yaml` refers to images by tag: `:latest` for the API, no tag at all for the migration job, and a minor-version tag for the proxy. Whoever can push to the registry can change what those tags point to, and the next pod restart would run it.

Pin every container and init container to its approved digest:

| Repository | Approved digest |
|---|---|
| `registry.lab.local/orders-api` (release 3.4.1) | `sha256:4f8c2a1e9b7d3c5a6e0f1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f6a` |
| `registry.lab.local/orders-migrate` | `sha256:9a8b7c6d5e4f30211203f4e5d6c7b8a99a8b7c6d5e4f30211203f4e5d6c7b8a9` |
| `registry.lab.local/envoy-proxy` (1.31.2) | `sha256:0c1d2e3f405162738495a6b7c8d9e0f10c1d2e3f405162738495a6b7c8d9e0f1` |

You may keep a readable tag in front of the digest (`repository:tag@sha256:...`): the digest is what the runtime pulls. The digests are fictional lab values.

Validate your workspace with `ctf challenge validate k8s-container-02`.
