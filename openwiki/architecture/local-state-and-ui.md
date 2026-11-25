---
type: "architecture"
title: "Local state and localhost UI"
description: "Where learner state lives and which boundaries the localhost UI enforces."
tags: ["ctf","state","ui"]
sources:
  - id: openwiki-source-e41820c8faf1432e142952bd
    resource: repo://platform/core/src/infrastructure/state/statePaths.ts
  - id: openwiki-source-8604ac5615ab8927dcfd8175
    resource: repo://ui/localhost-ui/src/server.ts
generated: { by: "codex", at: "2026-11-25T16:05:06.439Z" }
verified:
  - by: openwiki/0.7.2
    at: 2026-11-25T16:05:06.439Z
---

# Local state and localhost UI

## State ownership

`APPSEC_CTF_HOME` selects the state directory; without it the default is the user's `.appsec-ctf` directory. Helpers locate the profiles, settings, install key, progress, catalog cache and workspaces there. Keep learner state outside the versioned challenge definitions and preserve it before resetting a workshop.

## UI boundary

The UI reuses platform-core services for the catalog, profiles, submissions, validation, scoring and workshops. It listens on 127.0.0.1, port 3000 unless `PORT` is set, and accepts browser origins only from that port's localhost addresses. Requests whose Host header is not a localhost name are refused, and the server does not send an X-Powered-By header.

`APPSEC_CTF_UI_TOKEN` can require an `x-appsec-ui-token` header on mutating actions; when it is unset, those actions are not checked. Paths sent to the submission endpoints must resolve inside the state directory. This is an educational UI for one local learner, not a hosted multiuser service.

## Catalog integrity before a workshop

Run the package's validate-catalog and quality checks and review their results before relying on catalog-to-target links. The [maintainer guide](../../docs/MAINTAINER_GUIDE.md) describes how challenge packages fit together. A catalog row or published status does not itself prove that a target or test works.

Sources: [state paths](../../platform/core/src/infrastructure/state/statePaths.ts), [UI service imports](../../ui/localhost-ui/src/server.ts#L10-L34), [mutation-token check](../../ui/localhost-ui/src/server.ts#L75-L84), [Host check](../../ui/localhost-ui/src/server.ts#L103-L117), [state-directory confinement](../../ui/localhost-ui/src/server.ts#L154-L161), [UI binding](../../ui/localhost-ui/src/server.ts#L164-L185). Return to [quickstart](../quickstart.md).
