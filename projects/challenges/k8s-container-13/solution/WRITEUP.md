# Deleting a file in a later layer does not remove it

## Root cause

An image is a stack of layers, and each instruction that changes files adds one. `COPY . .` copied the whole build context, `deploy.env` included, into layer 2. `RUN rm -f deploy.env` did not edit layer 2: it added layer 4 with a whiteout entry (`.wh.deploy.env`) that hides the file from the running container. Anyone who pulls the image and unpacks it (`docker save`, `crane export`, any registry client) reads layer 2 and the key in it. The same happens with `ARG`/`ENV` values, which end up in the image config and history.

## Fix and rationale

Two separate problems, two fixes:

- **The next image.** The reference `Dockerfile` copies only what the app needs (`package.json` and lockfile, then `src/`), and `.dockerignore` excludes `deploy.env` and other secret file patterns, so the file never enters the build context. The key reaches the container at run time from the orchestrator's secret store (`DEPLOY_KEY` in the environment). If a build step ever needs a secret, BuildKit's `RUN --mount=type=secret` provides it without writing it to a layer.
- **The images already out there.** Version 1.4.0 cannot be recalled from every registry and cache. The key in it must be treated as public: `rotation.json` revokes `deploy-key-2026-11` and keeps `deploy-key-2026-12` active. Revocation is what made the vault refuse the key you found.

Squashing layers or rebuilding without the file is not enough on its own: the old tag and digest still exist.

## Keeping it fixed

- Scan images in CI for secrets across all layers, not only the final filesystem (for example Trivy's secret scanner or similar).
- Keep `.dockerignore` next to every `Dockerfile` and prefer explicit `COPY` lists over `COPY . .`.
- Give deploy keys short lifetimes, so a leak expires on its own.
