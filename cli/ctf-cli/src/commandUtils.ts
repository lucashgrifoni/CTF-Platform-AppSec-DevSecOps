import os from "node:os";
import path from "node:path";

import type { Command } from "commander";

import type { CatalogListFilter } from "@appsec/platform-core";
import { getActiveProfile } from "@appsec/platform-core";

import { cliExitFail } from "./output";

export async function requireActiveProfile(cmd: Command) {
  const profile = await getActiveProfile();
  if (!profile) return cliExitFail(cmd, "No active profile. Run: ctf profile set \"Your Name\"", 2);
  return profile;
}

/**
 * Option parser for file paths: expands a leading `~/`. The guides and the CLI hints use
 * `~/.appsec-ctf/...`, but cmd and Windows PowerShell 5.1 pass the tilde through as text.
 */
export function userPath(value: string): string {
  return /^~[\\/]/.test(value) ? path.join(os.homedir(), value.slice(2)) : value;
}

export function collectOption(value: string, previous: string[]): string[] {
  return previous.concat([value]);
}

const severityValues = ["low", "medium", "high", "critical"] as const;
const difficultyValues = ["easy", "medium", "advanced", "expert"] as const;
const statusValues = ["draft", "published", "deprecated"] as const;

/** Raised for a filter value outside its allowed set. Carries the flag and the choices. */
export class InvalidFilterValueError extends Error {
  constructor(flag: string, value: string, allowed: readonly string[]) {
    super(`Invalid value for ${flag}: "${value}". Expected one of: ${allowed.join(", ")}.`);
    this.name = "InvalidFilterValueError";
  }
}

/**
 * These used to return `undefined` for anything they did not recognise, and `undefined`
 * means "no filter" downstream. A typo or a case mismatch therefore widened the query
 * instead of failing it: `--severity BOGUS` and `--severity HIGH` both returned all 120
 * challenges, exit 0, while `--severity high` returned 40. An operator filtering for
 * critical work silently received the whole catalog. The same three parsers feed
 * `lab-tests run` and `workshop tracks create`, so a track could be built from a filter
 * that was never applied.
 */
function parseEnum<T extends string>(flag: string, allowed: readonly T[], value?: string): T | undefined {
  if (value === undefined) return undefined;
  if ((allowed as readonly string[]).includes(value)) return value as T;
  throw new InvalidFilterValueError(flag, value, allowed);
}

export function catalogFilterFromOptions(opts: {
  project?: string;
  challenge?: string;
  severity?: string;
  difficulty?: string;
  status?: string;
  tag?: string[];
}): CatalogListFilter {
  return {
    projectId: opts.project,
    challengeId: opts.challenge,
    severity: parseEnum("--severity", severityValues, opts.severity),
    difficulty: parseEnum("--difficulty", difficultyValues, opts.difficulty),
    status: parseEnum("--status", statusValues, opts.status),
    technicalTagsAny: opts.tag?.length ? opts.tag : undefined,
  };
}

/**
 * Same as `catalogFilterFromOptions`, but turns a rejected value into the documented
 * exit 2 ("command rejected before doing any work") instead of an unhandled throw.
 */
export function catalogFilterFromOptionsOrExit(
  cmd: Command,
  opts: Parameters<typeof catalogFilterFromOptions>[0],
): CatalogListFilter {
  try {
    return catalogFilterFromOptions(opts);
  } catch (e: unknown) {
    if (e instanceof InvalidFilterValueError) return cliExitFail(cmd, e.message, 2);
    throw e;
  }
}

/**
 * Arguments after a consecutive sequence in `process.argv` (e.g. ["tests","run"]).
 * Removes a single leading `--` (npm convention for forwarding flags).
 */
export function argvAfterSubcommands(seq: string[]): string[] {
  const raw = process.argv;
  for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== seq[0]) continue;
    let matched = true;
    for (let j = 1; j < seq.length; j++) {
      if (raw[i + j] !== seq[j]) {
        matched = false;
        break;
      }
    }
    if (!matched) continue;
    let rest = raw.slice(i + seq.length);
    if (rest[0] === "--") rest = rest.slice(1);
    return rest;
  }
  return [];
}
