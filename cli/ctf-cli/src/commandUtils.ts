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
    severity: opts.severity as CatalogListFilter["severity"],
    difficulty: opts.difficulty as CatalogListFilter["difficulty"],
    status: opts.status as CatalogListFilter["status"],
    technicalTagsAny: opts.tag && opts.tag.length ? opts.tag : undefined,
  };
}

/**
 * Argumentos após uma sequência consecutiva em `process.argv` (ex.: ["tests","run"]).
 * Remove um único `--` inicial (padrão npm para repassar flags).
 */
export function argvAfterSubcommands(seq: string[]): string[] {
  const raw = process.argv;
  outer: for (let i = 0; i < raw.length; i++) {
    if (raw[i] !== seq[0]) continue;
    for (let j = 1; j < seq.length; j++) {
      if (raw[i + j] !== seq[j]) continue outer;
    }
    let rest = raw.slice(i + seq.length);
    if (rest[0] === "--") rest = rest.slice(1);
    return rest;
  }
  return [];
}
