import fs from "node:fs/promises";
import path from "node:path";

import { Command } from "commander";

import { SubmissionIdSchema } from "@appsec/contracts";

import {
  generateEvidenceBundleTemplate,
  getActiveProfile,
  scoreSubmissionBundle,
  validateSubmissionBundle,
  validateSubmissionFileAllLayers,
} from "@appsec/platform-core";

import { msg } from "../messages/index.js";
import { userPath } from "../commandUtils";
import { createWriter } from "../output";

function printFeedbackSummary(
  w: ReturnType<typeof createWriter>,
  feedback: Array<{ code: string; phase: string; severity: string; message: string }>,
) {
  if (!feedback.length) return;
  const byPhase = new Map<string, number>();
  const bySeverity = new Map<string, number>();
  for (const item of feedback) {
    byPhase.set(item.phase, (byPhase.get(item.phase) ?? 0) + 1);
    bySeverity.set(item.severity, (bySeverity.get(item.severity) ?? 0) + 1);
  }
  const phases = [...byPhase.entries()].map(([k, v]) => `${k}:${v}`).join(", ");
  const severities = [...bySeverity.entries()].map(([k, v]) => `${k}:${v}`).join(", ");
  w.line(`Feedback summary -> phases[${phases}] severities[${severities}]`);
}

export function registerSubmission(parent: Command) {
  const sub = parent.command("submission").description("Validate and score bundles without writing the leaderboard");

  sub
    .command("init")
    .description("Generate an evidence bundle template from the latest challenge validation (correct hash)")
    .requiredOption("--challenge <id>", "ChallengeId")
    .requiredOption("--out <path>", "Output JSON file", userPath)
    .option("--submission-id <id>", "submissionId (optional)")
    .option("--created-at <iso>", "createdAt ISO8601 (optional; useful for determinism)")
    .option("--local-alias <alias>", "Local alias (optional)")
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ challenge: string; out: string; submissionId?: string; createdAt?: string; localAlias?: string }>();
      const profile = await getActiveProfile();
      // emitJson() is a no-op without --json, so reporting the error that way
      // made this exit 2 with no output at all in the default human mode.
      if (!profile) return w.fail(msg.NO_ACTIVE_PROFILE, 2);
      // Reject a malformed --submission-id here, with a sentence rather than the raw Zod
      // dump the schema would otherwise surface, and with exit 2: the input is refused
      // before any work is done. The id names the stored file, so it must not describe a
      // path — see SubmissionIdSchema.
      if (o.submissionId !== undefined) {
        const parsed = SubmissionIdSchema.safeParse(o.submissionId);
        if (!parsed.success) {
          return w.fail(
            `Invalid --submission-id "${o.submissionId}": ${parsed.error.issues[0]?.message ?? "not a valid submissionId"}`,
            2,
          );
        }
      }
      const bundle = await generateEvidenceBundleTemplate({
        challengeId: o.challenge,
        profile,
        createdAt: o.createdAt,
        submissionId: o.submissionId,
        localAlias: o.localAlias,
      });
      await fs.mkdir(path.dirname(path.resolve(o.out)), { recursive: true });
      await fs.writeFile(o.out, `${JSON.stringify(bundle, null, 2)}\n`, "utf8");
      w.emitJson({ ok: true, out: o.out, submissionId: bundle.submissionId, challengeId: bundle.challengeId });
      w.line(`Bundle template written to: ${o.out}`);
      w.line(`submissionId=${bundle.submissionId} challengeId=${bundle.challengeId}`);
    });

  sub
    .command("validate")
    .description("Validate the evidence bundle schema + deterministic hash of validationResult")
    .requiredOption("--bundle <path>", "Bundle JSON file", userPath)
    .addHelpText(
      "after",
      `
Quick validation, STRUCTURAL only:
  - Bundle JSON schema (required fields, types)
  - Deterministic hash of validationResult

For full 4-layer validation (structural + challenge + policy + lab-tests),
use: ctf submission validate-full --bundle <path>
`,
    )
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { bundle } = this.opts<{ bundle: string }>();
      const r = await validateSubmissionBundle({ bundlePath: bundle });
      if (!r.ok) {
        // `error` is the documented envelope key (docs/CLI_GUIDE.md); `errors`
        // is kept alongside it so callers can still read the individual items.
        w.emitJson({ ok: false, error: r.errors.join("; "), errors: r.errors });
        for (const e of r.errors) w.line(`error: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, challengeId: r.bundle.challengeId, submissionId: r.bundle.submissionId });
      w.line(`Valid bundle (${r.bundle.submissionId}) for challenge ${r.bundle.challengeId}.`);
    });

  sub
    .command("validate-full")
    .description("Layered validation (structural + challenge-specific + policy + lab-tests)")
    .requiredOption("--bundle <path>", "Bundle JSON file", userPath)
    .option("--workspace <path>", "Challenge workspace (optional; for policy/lab-tests)", userPath)
    .addHelpText(
      "after",
      `
Full 4-layer sequential validation (fail-fast):
  1. structural — bundle JSON schema (same as "submission validate")
  2. challenge  — evidence quality (root cause, remediation, references)
  3. policy     — conformance with policy packs associated with the challenge, if applicable
  4. lab-tests  — execution of the challenge's automatic tests, if applicable

Use "submission validate" for a quick schema-only check.
`,
    )
    .action(async function (this: Command) {
      const w = createWriter(this);
      const o = this.opts<{ bundle: string; workspace?: string }>();
      const out = await validateSubmissionFileAllLayers({ bundlePath: o.bundle, workspacePath: o.workspace });
      w.emitJson(out);
      w.line(`finalDecision=${out.result?.finalDecision ?? "n/a"}`);
      if (!out.ok) w.line(`error=${out.error}`);
      if (out.result?.feedback?.length) {
        printFeedbackSummary(w, out.result.feedback);
        for (const f of out.result.feedback) w.line(`- ${f.code} (${f.phase}, ${f.severity}): ${f.message}`);
      }
      if (!out.ok) process.exit(1);
    });

  sub
    .command("score")
    .description("Compute ScoreResult from a bundle (no persistence)")
    .requiredOption("--bundle <path>", "Bundle JSON file", userPath)
    .action(async function (this: Command) {
      const w = createWriter(this);
      const { bundle } = this.opts<{ bundle: string }>();
      const r = await scoreSubmissionBundle({ bundlePath: bundle });
      if (!r.ok) {
        // `error` is the documented envelope key (docs/CLI_GUIDE.md); `errors`
        // is kept alongside it so callers can still read the individual items.
        w.emitJson({ ok: false, error: r.errors.join("; "), errors: r.errors });
        for (const e of r.errors) w.line(`error: ${e}`);
        process.exit(1);
      }
      w.emitJson({ ok: true, score: r.score, challengeId: r.bundle.challengeId });
      w.line(`ok=${r.score.ok} totalPoints=${r.score.totalPoints}`);
    });
}
