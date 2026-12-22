import fs from "node:fs/promises";
import { Command } from "commander";

import {
  ExpertLockedError,
  InvalidEvidenceBundleError,
  getActiveProfile,
  queryChallengeShow,
  readOperationProgress,
  readChallengeHint,
  readChallengeWriteup,
  resetChallengeWorkspace,
  runDiscovery,
  runOperationStage,
  scoreSubmissionBundle,
  startChallenge,
  submitDiscoveryFlag,
  submitEvidence,
  validateChallenge,
} from "@appsec/platform-core";

import { userPath } from "../commandUtils";
import { cliExitFail, createWriter } from "../output";
import { fmt } from "../format.js";
import { msg } from "../messages/index.js";

function printFeedbackItems(
  w: ReturnType<typeof createWriter>,
  feedback: Array<{ code: string; phase: string; severity: string; message: string }>,
) {
  for (const f of feedback) {
    w.line(`  ${fmt.severity(f.severity.padEnd(8))} ${fmt.muted(f.phase.padEnd(12))} ${f.code}: ${f.message}`);
  }
}

export function registerChallenge(parent: Command) {
  const ch = parent.command("challenge").description("Challenge flow (workspace, validation, submission)");

  ch.command("show")
    .description("Show details of a challenge from the catalog")
    .argument("<challengeId>", "Challenge ID")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const res = await queryChallengeShow(challengeId);
      if (!res) return cliExitFail(this, msg.CHALLENGE_NOT_FOUND(challengeId));
      w.emitJson(res);
      w.line(`${fmt.id(res.challenge.id)}  ${res.challenge.title}`);
      w.line(`  project: ${res.challenge.projectId}`);
      w.line(`  ${fmt.difficulty(res.challenge.difficulty)} / ${fmt.severity(res.challenge.severity)} | ${res.challenge.status}`);
      w.line(`  tags: ${res.challenge.technicalTags.join(", ") || "(none)"}`);
      for (const o of res.challenge.learningObjectives) w.line(`  - ${o}`);
    });

  ch.command("hint")
    .description("Read a free mission hint (1 to 3)")
    .argument("<challengeId>", "Challenge ID")
    .argument("[n]", "Hint number", "1")
    .option("--stage <s>", msg.OPERATION_STAGE_OPTION)
    .action(async function (this: Command, challengeId: string, n: string) {
      const number = Number(n);
      const { stage } = this.opts<{ stage?: string }>();
      const result = await readChallengeHint(challengeId, number, stage === undefined ? undefined : Number(stage));
      const w = createWriter(this);
      if (!result.ok) return w.fail(msg[result.reason](challengeId, number));
      w.emitJson({ ok: true, challengeId, n: number, hint: result.text });
      w.line(result.text.trimEnd());
    });

  ch.command("progress")
    .description(msg.OPERATION_PROGRESS_HELP)
    .argument("<challengeId>", "Challenge ID")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return w.fail(msg.NO_ACTIVE_PROFILE);
      const result = await readOperationProgress(profile.profileId, challengeId);
      if (!result.ok) return w.fail(msg[result.reason](challengeId));
      w.emitJson({ ok: true, challengeId, stages: result.stages });
      for (const stage of result.stages) {
        w.line(`${stage.number}. ${stage.title} | ${msg.OPERATION_STAGE_STATUS(stage.solved, stage.runs)}${stage.solvedAt ? " | " + stage.solvedAt : ""}`);
      }
    });

  ch.command("stage")
    .description(msg.OPERATION_STAGE_HELP)
    .argument("<challengeId>", "Challenge ID")
    .argument("<stageNumber>", msg.OPERATION_STAGE_OPTION)
    .requiredOption("--input <file>", "File with your input for this stage, in the format its briefing describes", userPath)
    .action(async function (this: Command, challengeId: string, stageNumber: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const file = this.opts<{ input: string }>().input;
      let input: string;
      try {
        input = await fs.readFile(file, "utf8");
      } catch {
        return w.fail(msg.HUNT_INPUT_NOT_FOUND(file));
      }
      let res: Awaited<ReturnType<typeof runOperationStage>>;
      try {
        res = await runOperationStage({ profileId: profile.profileId, challengeId, stageNumber: Number(stageNumber), input });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      if (!res.ok) {
        const reasons = {
          "not-started": () => msg.HUNT_NOT_STARTED(challengeId),
          "no-such-stage": () => msg.OPERATION_STAGE_INVALID(),
          "previous-missing": () => msg.OPERATION_PREVIOUS_MISSING(Number(stageNumber) - 1),
          "input-too-large": () => msg.HUNT_INPUT_TOO_LARGE(),
          "input-has-token": () => msg.HUNT_INPUT_HAS_TOKEN(),
          timeout: () => msg.HUNT_TIMEOUT(),
          "harness-error": () => msg.HUNT_HARNESS_ERROR(),
        } as const;
        return w.fail(reasons[res.reason]());
      }
      w.emitJson({ ok: true, challengeId, stage: Number(stageNumber), solved: res.solved, output: res.output, receipt: res.receipt });
      w.line(res.output.trimEnd());
      w.line(res.solved ? fmt.success(msg.OPERATION_STAGE_SOLVED(Number(stageNumber), res.receipt ?? "")) : fmt.muted(msg.OPERATION_STAGE_NOT_SOLVED));
    });

  ch.command("writeup")
    .description("Read the explanation after passing mission validation")
    .argument("<challengeId>", "Challenge ID")
    .action(async function (this: Command, challengeId: string) {
      const result = await readChallengeWriteup(challengeId);
      const w = createWriter(this);
      if (!result.ok) return w.fail(msg[result.reason](challengeId));
      w.emitJson({ ok: true, challengeId, writeup: result.text });
      w.line(result.text.trimEnd());
    });

  ch.command("hunt")
    .description("Send one request to the original mission module and read the answer (Hunt missions)")
    .argument("<challengeId>", "Challenge ID")
    .requiredOption("--input <file>", "File with the request, in the format the briefing describes", userPath)
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const file = this.opts<{ input: string }>().input;
      let input: string;
      try {
        input = await fs.readFile(file, "utf8");
      } catch {
        return w.fail(msg.HUNT_INPUT_NOT_FOUND(file));
      }
      let res: Awaited<ReturnType<typeof runDiscovery>>;
      try {
        res = await runDiscovery({ profileId: profile.profileId, challengeId, input });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      if (!res.ok) {
        const reasons = {
          "not-started": () => msg.HUNT_NOT_STARTED(challengeId),
          "input-too-large": () => msg.HUNT_INPUT_TOO_LARGE(),
          "input-has-token": () => msg.HUNT_INPUT_HAS_TOKEN(),
          timeout: () => msg.HUNT_TIMEOUT(),
          "harness-error": () => msg.HUNT_HARNESS_ERROR(),
        } as const;
        return w.fail(reasons[res.reason]());
      }
      w.emitJson({ ok: true, challengeId, output: res.output });
      w.line(res.output.trimEnd());
    });

  ch.command("flag")
    .description("Submit the flag found in the hunt step (Hunt missions)")
    .argument("<challengeId>", "Challenge ID")
    .argument("<flag>", "The flag, CTF{...}")
    .action(async function (this: Command, challengeId: string, flag: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      let outcome: Awaited<ReturnType<typeof submitDiscoveryFlag>>;
      try {
        outcome = await submitDiscoveryFlag({ profileId: profile.profileId, challengeId, value: flag.trim() });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      if (outcome === "stages-required") return w.fail(msg.OPERATION_STAGES_REQUIRED);
      if (outcome === "miss") return w.fail(msg.FLAG_MISS());
      if (outcome === "input-required") return w.fail(msg.FLAG_INPUT_REQUIRED(challengeId));
      w.emitJson({ ok: true, challengeId, captured: true });
      w.line(fmt.success(msg.FLAG_CAPTURED(challengeId)));
    });

  ch.command("start")
    .description("Copy starter into the local workspace of the active profile")
    .argument("<challengeId>", "Challenge ID")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof startChallenge>>;
      try {
        res = await startChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof ExpertLockedError) return w.fail(msg.EXPERT_LOCKED(err.passed), 1);
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath, created: res.created });
      w.line(`${fmt.success(msg.WORKSPACE_READY(res.workspacePath))}`);
      // Starting an already-started challenge keeps the participant's edits. Say so,
      // rather than leaving them to wonder whether their work survived.
      if (!res.created) w.line(fmt.muted(msg.WORKSPACE_KEPT(challengeId)));
      w.line(fmt.muted(msg.NEXT_EDIT(res.workspacePath)));
      w.line(fmt.muted(msg.NEXT_VALIDATE(challengeId)));
      w.debug(`workspacePath=${res.workspacePath} created=${res.created}`);
    });

  ch.command("validate")
    .description("Run package validators against the workspace (updates progress)")
    .argument("<challengeId>", "Challenge ID")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId}`);
      let res: Awaited<ReturnType<typeof validateChallenge>>;
      try {
        res = await validateChallenge({ profileId: profile.profileId, challengeId });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      const attemptStr = res.attempts ? fmt.muted(` | ${msg.ATTEMPTS(res.attempts)}`) : "";
      w.emitJson({ ok: true, finalDecision: res.report.finalDecision, points: res.points, report: res.report });
      w.line(`${fmt.decision(res.report.finalDecision)} | points=${fmt.points(res.points)}${attemptStr}`);
      w.debug(`decision=${res.report.finalDecision} points=${res.points}`);
      if (res.report.finalDecision === "pass") {
        w.line(fmt.muted(msg.NEXT_CREATE_BUNDLE(challengeId)));
        w.line(fmt.muted(msg.NEXT_SUBMIT(challengeId)));
      } else {
        w.line(fmt.muted(msg.NEXT_FIX));
        printFeedbackItems(w, res.report.feedback);
      }
    });

  ch.command("submit")
    .description("Record an evidence bundle JSON (scoring + leaderboard when applicable)")
    .argument("<challengeId>", "Challenge ID")
    .requiredOption("--evidence <path>", "Path to the evidence bundle JSON", userPath)
    .option("--dry-run", "Simulate submission: compute the score without writing to the leaderboard", false)
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const opts = this.opts<{ evidence: string; dryRun: boolean }>();
      const evidencePath = opts.evidence;
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId} evidence=${evidencePath} dryRun=${opts.dryRun}`);
      try {
        await fs.stat(evidencePath);
      } catch {
        return cliExitFail(this, msg.EVIDENCE_NOT_FOUND(evidencePath));
      }
      if (opts.dryRun) {
        // Route through the real submit path in dry mode. This used to call
        // scoreSubmissionBundle, which checks only the schema and the bundle's own hash,
        // so a bundle whose verdict was forged and whose keyless hash was recomputed got
        // a confident points=79/exit 0 here and was then refused by the real submit. A
        // simulation that does not run the gate it simulates is worse than none.
        let preview: Awaited<ReturnType<typeof submitEvidence>>;
        try {
          preview = await submitEvidence({
            profileId: profile.profileId,
            challengeId,
            evidenceBundlePath: evidencePath,
            dryRun: true,
          });
        } catch (err) {
          // A schema-invalid bundle carries per-field detail; keep it, in one document.
          if (err instanceof InvalidEvidenceBundleError) {
            w.emitJson({ ok: false, error: msg.BUNDLE_INVALID, errors: err.issues, dryRun: true });
            for (const e of err.issues) w.line(fmt.fail(`error: ${e}`));
            return w.fail(msg.BUNDLE_INVALID, 1);
          }
          if (err instanceof Error) return w.fail(err.message, 1);
          throw err;
        }
        if (!preview.score.ok) {
          // One document, carrying the documented `error` envelope key alongside the
          // per-field detail. Exiting through `w.fail` keeps the writer's single-document
          // guarantee; `cliExitFail` does not share that state.
          const errors = preview.score.explanation ?? [];
          w.emitJson({ ok: false, error: msg.BUNDLE_INVALID, errors, dryRun: true });
          for (const e of errors) w.line(fmt.fail(`error: ${e}`));
          return w.fail(msg.BUNDLE_INVALID, 1);
        }
        w.emitJson({ ok: true, dryRun: true, points: preview.points });
        w.line(`${fmt.warn(msg.DRY_RUN_SCORE(preview.points))}`);
        w.line(fmt.muted(msg.DRY_RUN_HINT));
        return;
      }
      let res: Awaited<ReturnType<typeof submitEvidence>>;
      try {
        res = await submitEvidence({
          profileId: profile.profileId,
          challengeId,
          evidenceBundlePath: evidencePath,
        });
      } catch (err) {
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({
        ok: true,
        points: res.points,
        score: res.score,
        leaderboardVersion: res.leaderboard.version,
        progression: res.progression,
      });
      w.line(`${fmt.success(msg.SUBMISSION_RECORDED)} points=${fmt.points(res.points)}`);
      if (!res.score.ok) w.line(fmt.warn(msg.SUBMISSION_NOT_CLEARED(challengeId)));
      const base = res.score.breakdown?.basePoints ?? 0;
      w.line(fmt.muted(`  base: ${base}`));
      for (const b of res.score.bonuses) {
        const sign = b.points >= 0 ? "+" : "";
        w.line(fmt.muted(`  ${sign}${b.points}  ${b.code}: ${b.reason}`));
      }
      for (const d of res.score.deductions) {
        w.line(fmt.muted(`  -${Math.abs(d.points)} ${d.code}: ${d.reason}`));
      }
      w.line(fmt.muted(msg.NEXT_LEADERBOARD));
      if (res.progression) {
        const { after, leveledUp, newBadges } = res.progression;
        const level = msg.SUBMIT_PROGRESSION(after.level.level, after.level.title, after.xp);
        w.line(leveledUp ? `${fmt.success(msg.SUBMIT_LEVEL_UP)} ${level}` : level);
        for (const id of newBadges) {
          const badge = after.badges.find((b) => b.id === id);
          w.line(fmt.success(msg.SUBMIT_NEW_BADGE(badge?.name ?? id)));
        }
      }
    });

  ch.command("reset")
    .description("Reset workspace to the starter's initial state (discards modifications)")
    .argument("<challengeId>", "Challenge ID")
    .option("--keep-progress", "Reset the workspace but keep the progress history")
    .action(async function (this: Command, challengeId: string) {
      const w = createWriter(this);
      const profile = await getActiveProfile();
      if (!profile) return cliExitFail(this, msg.NO_ACTIVE_PROFILE);
      const keepProgress = this.opts<{ keepProgress?: boolean }>().keepProgress ?? false;
      w.debug(`profileId=${profile.profileId} challengeId=${challengeId} keepProgress=${keepProgress}`);
      let res: Awaited<ReturnType<typeof resetChallengeWorkspace>>;
      try {
        res = await resetChallengeWorkspace({ profileId: profile.profileId, challengeId, keepProgress });
      } catch (err) {
        if (err instanceof ExpertLockedError) return w.fail(msg.EXPERT_LOCKED(err.passed), 1);
        if (err instanceof Error) return cliExitFail(this, err.message, 1);
        throw err;
      }
      w.emitJson({ ok: true, workspacePath: res.workspacePath, progressReset: !keepProgress });
      w.line(`${fmt.success(msg.WORKSPACE_RESET(res.workspacePath))}`);
      if (keepProgress) {
        w.line(fmt.muted(msg.PROGRESS_KEPT));
      } else {
        w.line(fmt.muted(msg.PROGRESS_RESET));
      }
      w.line(fmt.muted(msg.NEXT_VALIDATE_AFTER_RESET(challengeId)));
    });
}
