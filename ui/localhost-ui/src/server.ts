import cors from "cors";
import express from "express";
import fs from "node:fs";
import path from "node:path";
import type { NextFunction, Request, RequestHandler, Response } from "express";

const _pkgPath = path.resolve(__dirname, "../../../package.json");
const _pkg = JSON.parse(fs.readFileSync(_pkgPath, "utf-8")) as { version: string };

import {
  bootstrapLab,
  buildDashboardAggregateForProfile,
  buildDashboardCohortView,
  createOrActivateProfile,
  getActiveProfile,
  getLeaderboardSnapshot,
  getPlayerActivity,
  getPlayerReport,
  REPORT_CONTENT_SECURITY_POLICY,
  getPlayerProgression,
  getWorkshopState,
  listProgressForProfile,
  queryCatalogList,
  queryChallengeShow,
  runLabDoctor,
  scoreSubmissionBundle,
  startChallenge,
  submitEvidence,
  validateChallenge,
  validateSubmissionBundle,
  workshopStatus,
  workshopSessionFromProgress,
  workshopExport,
  workshopProjectStart,
  workshopProjectNext,
  workshopProjectStatus,
  workshopProjectList,
} from "@appsec/platform-core";

const severityValues = ["low", "medium", "high", "critical"] as const;
const difficultyValues = ["easy", "medium", "advanced", "expert"] as const;
const statusValues = ["draft", "published", "deprecated"] as const;

const DEMO_PROFILE_IDS = new Set(["p-demo-playablecore"]);
const DEMO_DISPLAY_NAMES = new Set(["PlayableCore"]);

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

function resolveSingleParam(value: string | string[]): string {
  return Array.isArray(value) ? value[0] : value;
}

function parseTagFilter(query: Request["query"]): string[] | undefined {
  const raw = query.tag;
  if (!raw) return undefined;
  const items = Array.isArray(raw) ? raw : [raw];
  const tags = items
    .map((v) => {
      if (typeof v === "string") return v;
      if (typeof v === "number") return String(v);
      return "";
    })
    .map((s) => s.trim())
    .filter(Boolean);
  return tags.length ? tags : undefined;
}

async function requireProfile(res: Response) {
  const profile = await getActiveProfile();
  if (!profile) {
    res.status(401).json({ error: 'No active profile. Use the CLI: ctf profile set "Name"' });
    return null;
  }
  return profile;
}

function requireUiMutationToken(req: Request, res: Response): boolean {
  const expected = process.env.APPSEC_CTF_UI_TOKEN;
  if (!expected || expected.trim().length === 0) return true;
  const provided = req.header("x-appsec-ui-token");
  if (provided && provided === expected) return true;
  res.status(403).json({
    error: "Invalid token for local mutating action. Set the x-appsec-ui-token header or disable APPSEC_CTF_UI_TOKEN.",
  });
  return false;
}

/**
 * Express 4 does not forward a rejected promise from an async handler to the
 * error middleware; the rejection becomes an unhandled one and the request
 * hangs until it times out. Wrapping every async route restores the contract.
 */
function route(handler: (req: Request, res: Response) => Promise<unknown>): RequestHandler {
  return (req, res, next) => {
    handler(req, res).catch(next);
  };
}

/**
 * The loopback bind and the CORS allowlist do not stop DNS rebinding: an
 * attacker-controlled name that resolves to 127.0.0.1 produces a same-origin
 * request, which carries no cross-origin Origin header and is therefore
 * accepted by the origin callback below. Pinning the Host header closes that.
 */
function requireLoopbackHost(port: number): RequestHandler {
  const allowed = new Set([
    `127.0.0.1:${port}`,
    `localhost:${port}`,
    `[::1]:${port}`,
    "127.0.0.1",
    "localhost",
    "[::1]",
  ]);
  return (req, res, next) => {
    const host = req.headers.host;
    if (!host || allowed.has(host.toLowerCase())) return next();
    res.status(403).json({ error: "This UI only accepts requests addressed to localhost." });
  };
}

async function ensureBootstrapped(): Promise<string | null> {
  try {
    const { stateDir } = await bootstrapLab();
    return stateDir;
  } catch (e: unknown) {
    // eslint-disable-next-line no-console
    console.warn("bootstrapLab failed/partially executed:", e instanceof Error ? e.message : String(e));
    return null;
  }
}

/**
 * Confines a request-supplied filesystem path to the lab state directory.
 *
 * The CLI may legitimately read a bundle from anywhere the user points it at —
 * that is the user's own shell. The HTTP surface may not: without this, POST
 * /api/submission/validate with any path returned the JSON parse error, and
 * that error embeds the first characters of the file, turning the endpoint
 * into a read oracle for anything the process can open. `workshopExport`
 * already applies the same rule to its write path.
 *
 * Containment is decided with `path.relative` rather than by comparing the resolved
 * strings. The string form was correct about traversal but wrong about case: Windows
 * paths differing only in case — `c:\users\...` for `C:\Users\...`, which is what a user
 * gets from typing or pasting — resolved to a string that did not `startsWith` the root,
 * so a legitimate path inside the state directory was answered with 400. `path.relative`
 * applies the platform's own comparison rules and still refuses both traversal and the
 * classic sibling-prefix case (`<root>-evil`).
 *
 * Not handled: a symlink inside the state directory pointing outside it still resolves as
 * contained, because this check is lexical. Doing better means realpath on an async path,
 * which the surrounding routes are not shaped for. On a loopback-only UI where the link
 * would have to be planted by the same local user this is recorded as residual risk
 * rather than fixed here.
 */
function resolveInsideStateDir(stateDir: string | null, candidate: string): string | null {
  if (!stateDir) return null;
  const root = path.resolve(stateDir);
  const resolved = path.resolve(path.isAbsolute(candidate) ? candidate : path.join(root, candidate));
  const relative = path.relative(root, resolved);
  const inside = relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
  return inside ? resolved : null;
}

async function main() {
  const stateDir = await ensureBootstrapped();

  const port = Number(process.env.PORT ?? "3000");
  const app = express();
  app.disable("x-powered-by");
  app.use(requireLoopbackHost(port));
  // The browser origin must match the effective port (default 3000 or alternate E2E/PORT).
  const allowedOrigins = new Set([`http://127.0.0.1:${port}`, `http://localhost:${port}`]);
  app.use(
    cors({
      origin(origin, cb) {
        // Allow calls without Origin (curl/CLI) and explicit local browser.
        if (!origin || allowedOrigins.has(origin)) return cb(null, true);
        return cb(new Error("Origin not allowed for this local UI."), false);
      },
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  const host = "127.0.0.1";
  const publicDir = path.join(__dirname, "public");
  app.use(express.static(publicDir));

  app.get("/api/system/health", route(async (_req: Request, res: Response) => {
    const doctor = await runLabDoctor();
    const activeProfile = await getActiveProfile();
    res.json({
      ok: doctor.allOk,
      version: _pkg.version,
      mode: "lab-only-localhost",
      localhostOnly: true,
      checks: doctor.checks,
      stateDir,
      activeProfile,
    });
  }));

  app.get("/api/overview", route(async (_req: Request, res: Response) => {
    const profile = await getActiveProfile();
    const catalog = await queryCatalogList({});
    const leaderboard = await getLeaderboardSnapshot();
    const payload: Record<string, unknown> = {
      projectsCount: catalog.projects.length,
      challengesCount: catalog.challenges.length,
      leaderboardEntries: leaderboard.entries.length,
      activeProfile: profile,
    };
    if (profile) {
      const progress = await listProgressForProfile({ profileId: profile.profileId });
      const passed = progress.filter((p) => p.lastValidation?.finalDecision === "pass").length;
      payload.progress = { started: progress.length, passed };
      payload.dashboard = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
    }
    res.json(payload);
  }));

  app.get("/api/catalog/projects", route(async (_req: Request, res: Response) => {
    const catalog = await queryCatalogList({});
    res.json({ projects: catalog.projects });
  }));

  app.get("/api/catalog/challenges", route(async (req: Request, res: Response) => {
    const severity = asString(req.query.severity);
    const difficulty = asString(req.query.difficulty);
    const status = asString(req.query.status);
    const filter = {
      projectId: asString(req.query.project),
      challengeId: asString(req.query.challenge),
      severity: severityValues.includes(severity as (typeof severityValues)[number])
        ? (severity as (typeof severityValues)[number])
        : undefined,
      difficulty: difficultyValues.includes(difficulty as (typeof difficultyValues)[number])
        ? (difficulty as (typeof difficultyValues)[number])
        : undefined,
      status: statusValues.includes(status as (typeof statusValues)[number]) ? (status as (typeof statusValues)[number]) : undefined,
      technicalTagsAny: parseTagFilter(req.query),
    };
    const catalog = await queryCatalogList(filter);
    res.json(catalog);
  }));

  app.get("/api/challenges/:challengeId", route(async (req: Request, res: Response) => {
    const challengeId = resolveSingleParam(req.params.challengeId);
    const detail = await queryChallengeShow(challengeId);
    if (!detail) return res.status(404).json({ error: `Challenge not found: ${challengeId}` });
    return res.json(detail);
  }));

  app.get("/api/progress", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const progress = await listProgressForProfile({ profileId: profile.profileId });
    res.json({ profile, progress });
  }));

  app.get("/api/dashboard", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const dashboard = await buildDashboardAggregateForProfile({ profileId: profile.profileId });
    res.json({ profile, dashboard });
  }));

  app.get("/api/progression", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    res.json(await getPlayerProgression({ profileId: profile.profileId }));
  }));

  app.get("/api/activity", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    res.json(await getPlayerActivity({ profileId: profile.profileId }));
  }));

  app.get("/api/dashboard/cohort", route(async (_req: Request, res: Response) => {
    const view = await buildDashboardCohortView();
    res.json(view);
  }));

  app.get("/api/leaderboard", route(async (req: Request, res: Response) => {
    const { buildLocalLeaderboardView } = await import("@appsec/platform-core");
    const view = await buildLocalLeaderboardView();
    const includeDemo = String(req.query.include_demo ?? "").toLowerCase() === "true";
    const entries = includeDemo
      ? view.entries
      : view.entries.filter((e) => !DEMO_PROFILE_IDS.has(e.profileId) && !DEMO_DISPLAY_NAMES.has(e.displayName));
    res.json({ ...view, entries });
  }));

  app.get("/api/workshop", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const rows = await listProgressForProfile({ profileId: profile.profileId });
    res.json({ profile, sessions: rows.map(workshopSessionFromProgress) });
  }));

  app.get("/api/workshop/status", route(async (_req: Request, res: Response) => {
    const st = await workshopStatus();
    res.json(st);
  }));

  app.post("/api/workshop/export", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const outPath = asString(req.body?.outPath);
    if (!outPath) return res.status(400).json({ error: "body.outPath is required." });
    try {
      const ex = await workshopExport({ outPath });
      res.json({ ok: true, exportedAt: ex.exportedAt, outPath });
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Workshop export failed.";
      // A path outside the export directory is the caller's mistake, not a server fault.
      // It answered 500, unlike the sibling bundlePath guards below which answer 400, so
      // the UI reported an internal error for ordinary bad input.
      const rejectedPath = /outside allowed area/i.test(message);
      res.status(rejectedPath ? 400 : 500).json({ error: message });
    }
  }));

  // Per-project workshop - sequential checkpoints
  app.get("/api/workshop/project/sessions", route(async (_req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const sessions = await workshopProjectList({ profileId: profile.profileId });
    return res.json({ sessions });
  }));

  app.get("/api/workshop/project/:projectId/status", route(async (req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const projectId = resolveSingleParam(req.params.projectId);
    const { session, currentChallengeId, completed } = await workshopProjectStatus({
      profileId: profile.profileId,
      projectId,
    });
    if (!session)
      return res.status(404).json({ error: "Project session not found. Start with the CLI: ctf workshop start <projectId>" });
    const total = session.checkpoints.length;
    const position = completed ? total : session.currentIndex + 1;
    return res.json({
      session,
      currentChallengeId,
      completed,
      progress: { position, total, checkpoints: session.checkpoints },
    });
  }));

  app.get("/api/workshop/:challengeId", route(async (req: Request, res: Response) => {
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    const state = await getWorkshopState({ profileId: profile.profileId, challengeId });
    if (!state) return res.status(404).json({ error: "Challenge not started for this profile." });
    return res.json({ state, session: workshopSessionFromProgress(state) });
  }));

  app.post("/api/workshop/:challengeId/start", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    try {
      const { workspacePath } = await startChallenge({ profileId: profile.profileId, challengeId });
      return res.json({ workspacePath });
    } catch (e: unknown) {
      return res.status(422).json({ error: e instanceof Error ? e.message : "Failed to start challenge." });
    }
  }));

  app.post("/api/workshop/:challengeId/validate", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    try {
      const { report, points } = await validateChallenge({ profileId: profile.profileId, challengeId });
      return res.json({ report, points });
    } catch (e: unknown) {
      return res.status(422).json({ error: e instanceof Error ? e.message : "Failed to validate challenge." });
    }
  }));

  app.post("/api/submission/validate", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const bundlePath = asString(req.body?.bundlePath);
    if (!bundlePath) return res.status(400).json({ error: "body.bundlePath is required." });
    const safe = resolveInsideStateDir(stateDir, bundlePath);
    if (!safe) return res.status(400).json({ error: "bundlePath must point inside the lab state directory." });
    try {
      const out = await validateSubmissionBundle({ bundlePath: safe });
      return res.json(out);
    } catch (e: unknown) {
      return res.status(422).json({ error: e instanceof Error ? e.message : "Failed to validate submission bundle." });
    }
  }));

  app.post("/api/submission/score", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const bundlePath = asString(req.body?.bundlePath);
    if (!bundlePath) return res.status(400).json({ error: "body.bundlePath is required." });
    const safe = resolveInsideStateDir(stateDir, bundlePath);
    if (!safe) return res.status(400).json({ error: "bundlePath must point inside the lab state directory." });
    try {
      const out = await scoreSubmissionBundle({ bundlePath: safe });
      return res.json(out);
    } catch (e: unknown) {
      return res.status(422).json({ error: e instanceof Error ? e.message : "Failed to score submission bundle." });
    }
  }));

  // Challenge actions (REST-style under /api/challenges/:id)
  app.post("/api/challenges/:challengeId/start", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    try {
      const { workspacePath } = await startChallenge({ profileId: profile.profileId, challengeId });
      return res.json({ ok: true, workspacePath });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  app.post("/api/challenges/:challengeId/validate", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    try {
      const { report, points, attempts } = await validateChallenge({ profileId: profile.profileId, challengeId });
      return res.json({ ok: true, report, points, attempts });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  app.post("/api/challenges/:challengeId/submit", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const challengeId = resolveSingleParam(req.params.challengeId);
    const evidenceBundlePath = asString(req.body?.evidenceBundlePath);
    if (!evidenceBundlePath) return res.status(400).json({ error: "body.evidenceBundlePath is required." });
    const safeBundle = resolveInsideStateDir(stateDir, evidenceBundlePath);
    if (!safeBundle) {
      return res.status(400).json({ error: "evidenceBundlePath must point inside the lab state directory." });
    }
    try {
      const result = await submitEvidence({ profileId: profile.profileId, challengeId, evidenceBundlePath: safeBundle });
      return res.json({
        ok: true,
        points: result.points,
        leaderboardVersion: result.leaderboard.version,
        score: result.score,
        progression: result.progression,
      });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  // Workshop project sequential flow
  app.post("/api/workshop/project/:projectId/start", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const projectId = resolveSingleParam(req.params.projectId);
    try {
      const result = await workshopProjectStart({ profileId: profile.profileId, projectId });
      return res.json({ ok: true, session: result.session, currentChallengeId: result.currentChallengeId });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  app.post("/api/workshop/project/:projectId/next", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const profile = await requireProfile(res);
    if (!profile) return;
    const projectId = resolveSingleParam(req.params.projectId);
    try {
      const result = await workshopProjectNext({ profileId: profile.profileId, projectId });
      return res.json({ ok: true, session: result.session, currentChallengeId: result.currentChallengeId, completed: result.completed });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  // Profile creation
  app.post("/api/profiles", route(async (req: Request, res: Response) => {
    if (!requireUiMutationToken(req, res)) return;
    const displayName = asString(req.body?.displayName);
    if (!displayName) return res.status(400).json({ error: "body.displayName is required." });
    try {
      const profile = await createOrActivateProfile({ displayName });
      return res.status(201).json({ ok: true, profile });
    } catch (err) {
      return res.status(422).json({ error: err instanceof Error ? err.message : String(err) });
    }
  }));

  // The progress report: one self-contained HTML document, served with the same policy it
  // declares, so the browser loads nothing else while showing or printing it.
  app.get("/report", route(async (_req: Request, res: Response) => {
    const profile = await getActiveProfile();
    if (!profile) {
      res.status(401).type("text/plain").send('No active profile. Use the CLI: ctf profile set "Name"');
      return;
    }
    const { html } = await getPlayerReport({ profileId: profile.profileId });
    res.set({
      "Content-Security-Policy": REPORT_CONTENT_SECURITY_POLICY,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Cache-Control": "no-store",
    });
    res.type("html").send(html);
  }));

  // Express 5 (path-to-regexp 8) rejects a bare `*`; the wildcard must be named.
  // `{*splat}` keeps it optional, so `/api/` and `/` still match as they did on Express 4.
  app.all("/api/{*splat}", (req: Request, res: Response) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.path}` });
  });

  app.get("/{*splat}", (_req: Request, res: Response) => {
    // Passing `root` keeps the dotfile check on "index.html" alone. With an absolute path,
    // Express 5 (send 1.x) also checks every ancestor directory and refuses the file when
    // the checkout lives under a dot-directory such as `~/.local`.
    res.sendFile("index.html", { root: publicDir });
  });

  // Terminal error handler. Without it Express falls back to its default,
  // which renders the stack trace into the response outside production —
  // leaking absolute filesystem paths to whatever made the request.
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : String(err);
    // eslint-disable-next-line no-console
    console.error(`[ui] ${req.method} ${req.path} failed:`, message);
    if (res.headersSent) return;
    res.status(500).json({ error: message });
  });

  // Express 5 hands a listen error (EADDRINUSE, EACCES) to this callback instead of
  // throwing, so without the check a failed start would log success and keep running.
  app.listen(port, host, (err?: Error) => {
    if (err) {
      // eslint-disable-next-line no-console
      console.error(err.stack ?? String(err));
      process.exit(1);
    }
    // eslint-disable-next-line no-console
    console.log(`Local UI at http://${host}:${port} (localhost only).`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error((err as { stack?: string })?.stack ?? String(err));
  process.exit(1);
});