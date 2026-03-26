import type { Command } from "commander";

import type { CatalogListFilter } from "@appsec/platform-core";
import { getActiveProfile } from "@appsec/platform-core";

import { cliExitFail } from "./output";

export async function requireActiveProfile(cmd: Command) {
  const profile = await getActiveProfile();
  if (!profile) return cliExitFail(cmd, "Nenhum perfil ativo. Execute: ctf profile set \"O seu nome\"", 2);
  return profile;
}

export function collectOption(value: string, previous: string[]): string[] {
  return previous.concat([value]);
}

const severityValues = ["low", "medium", "high", "critical"] as const;
const difficultyValues = ["easy", "medium", "advanced"] as const;
const statusValues = ["draft", "published", "deprecated"] as const;

function parseSeverity(value?: string): CatalogListFilter["severity"] | undefined {
  if (!value) return undefined;
  return (severityValues as readonly string[]).includes(value) ? (value as CatalogListFilter["severity"]) : undefined;
}

function parseDifficulty(value?: string): CatalogListFilter["difficulty"] | undefined {
  if (!value) return undefined;
  return (difficultyValues as readonly string[]).includes(value) ? (value as CatalogListFilter["difficulty"]) : undefined;
}

function parseStatus(value?: string): CatalogListFilter["status"] | undefined {
  if (!value) return undefined;
  return (statusValues as readonly string[]).includes(value) ? (value as CatalogListFilter["status"]) : undefined;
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
    severity: parseSeverity(opts.severity),
    difficulty: parseDifficulty(opts.difficulty),
    status: parseStatus(opts.status),
    technicalTagsAny: opts.tag?.length ? opts.tag : undefined,
  };
}

/**
 * Argumentos após uma sequência consecutiva em `process.argv` (ex.: ["tests","run"]).
 * Remove um único `--` inicial (padrão npm para repassar flags).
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
