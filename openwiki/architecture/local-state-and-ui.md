---
type: "architecture"
title: "Local state and localhost UI"
description: "Where learner state lives and which boundaries the localhost UI enforces."
tags: ["ctf","state","ui"]
verified:
  - by: openwiki/0.7.2
    at: 2026-12-22T14:35:34.964Z
sources:
  - id: openwiki-source-e41820c8faf1432e142952bd
    resource: repo://platform/core/src/infrastructure/state/statePaths.ts
  - id: openwiki-source-e5e8176133a9c8e11746bfe0
    resource: repo://platform/core/src/services/catalogUpgrade.test.ts
  - id: openwiki-source-efbff3ec082cf5d57754cd5a
    resource: repo://platform/core/src/services/internal/catalogService.ts
  - id: openwiki-source-eecd6e0a2c98948102b71a3e
    resource: repo://platform/core/src/services/internal/challengeLifecycleService.ts
  - id: openwiki-source-f5dceaaa3b23e4691ec455c5
    resource: repo://platform/core/src/services/internal/readSubmissions.ts
  - id: openwiki-source-c9b905c726d8425544e5d48f
    resource: repo://platform/core/src/services/workshopOrchestrationApplication.ts
  - id: openwiki-source-b553f89dc414bec57d14fdee
    resource: repo://platform/leaderboard-store/src/leaderboardStore.ts
  - id: openwiki-source-8604ac5615ab8927dcfd8175
    resource: repo://ui/localhost-ui/src/server.ts
generated: { by: "local-agent", at: "2026-12-22T13:57:31.087Z" }
---

# Local state and localhost UI

## State ownership

`APPSEC_CTF_HOME` selects the state directory; without it the default is the user's `.appsec-ctf` directory. Path helpers locate the profiles, settings, install key, progress, workspaces and workshop files there. Submitted evidence bundles are stored under `submissions/`, and the leaderboard in `leaderboard.json`. Keep learner state outside the versioned challenge definitions, and copy it before `challenge reset`, which deletes the workspace and also clears that challenge's progress unless `--keep-progress` is given.

## Catalog source

The catalog is not part of that state. It is read from the repository on every load, so after an upgrade the player sees the missions of the installed version without running bootstrap again. A `catalog-cache.json` left in the state directory by 4.0.1 or earlier is ignored.

## UI boundary

The UI reuses platform-core services for the catalog, profiles, submissions, validation, scoring, progression and workshops. It listens on 127.0.0.1, port 3000 unless `PORT` is set, and accepts browser origins only from that port's localhost addresses. A request whose Host header is not `localhost`, `127.0.0.1` or `[::1]`, alone or with that port, gets a 403; a request with no Host header passes this check. The server does not send an X-Powered-By header.

`APPSEC_CTF_UI_TOKEN` can require an `x-appsec-ui-token` header on mutating actions; when it is unset, those actions are not checked. Bundle paths sent to the submission endpoints must resolve inside the state directory, and the output path of a workshop export inside its `exports/` folder. Both checks compare paths and do not follow symbolic links, so a link planted inside the directory can still point outside it.

An unknown `/api` path answers 404 with a JSON error. An unhandled error answers 500 with its message and no stack trace. This is an educational UI for one local learner, not a hosted multiuser service.

## Catalog integrity before a workshop

Run the package's `validate-catalog` and `quality:check` scripts and review their results before relying on catalog-to-target links. The [maintainer guide](../../docs/MAINTAINER_GUIDE.md) describes how challenge packages fit together. A catalog row or published status does not itself prove that a target or test works.

Sources: [state paths](../../platform/core/src/infrastructure/state/statePaths.ts), [stored submissions](../../platform/core/src/services/internal/readSubmissions.ts), [leaderboard store](../../platform/leaderboard-store/src/leaderboardStore.ts), [catalog loading](../../platform/core/src/services/internal/catalogService.ts), [challenge reset](../../platform/core/src/services/internal/challengeLifecycleService.ts), [workshop export](../../platform/core/src/services/workshopOrchestrationApplication.ts), [UI server](../../ui/localhost-ui/src/server.ts). Return to [quickstart](../quickstart.md).
