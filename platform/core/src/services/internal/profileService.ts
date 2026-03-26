import crypto from "node:crypto";

import { ProfileSchema, type Profile } from "@appsec/contracts";

import { settingsPath, profilesPath } from "../../infrastructure/state/statePaths";
import { jsonFileStore } from "../../infrastructure/state/jsonFileStore";

function randomProfileId(): string {
  const bytes = crypto.randomBytes(5); // 10 chars hex
  return `p-${bytes.toString("hex")}`.slice(0, 12);
}

function normalizeDisplayName(name: string): string {
  const cleaned = name.trim().slice(0, 80);
  return cleaned.length ? cleaned : "Participant";
}

function resolveActiveProfileId(settings: unknown): string | null {
  const activeProfileId = (settings as { activeProfileId?: unknown } | null | undefined)?.activeProfileId;
  return typeof activeProfileId === "string" && activeProfileId.trim().length ? activeProfileId : null;
}

export async function listProfiles(stateDir: string): Promise<Profile[]> {
  const profiles = await jsonFileStore.readJsonFile<Profile[]>(profilesPath(stateDir));
  return (profiles ?? []).map((profile) => ProfileSchema.parse(profile));
}

export async function saveProfiles(stateDir: string, profiles: Profile[]): Promise<void> {
  await jsonFileStore.writeJsonAtomic(profilesPath(stateDir), profiles);
}

export async function getActiveProfileId(stateDir: string): Promise<string | null> {
  const settings = await jsonFileStore.readJsonFile<unknown>(settingsPath(stateDir));
  if (!settings) return null;
  return resolveActiveProfileId(settings);
}

export async function setActiveProfileId(stateDir: string, profileId: string): Promise<void> {
  const current = (await jsonFileStore.readJsonFile<Record<string, unknown>>(settingsPath(stateDir))) ?? {};
  current.activeProfileId = profileId;
  await jsonFileStore.writeJsonAtomic(settingsPath(stateDir), current);
}

export function findProfileByDisplayName(profiles: Profile[], displayName: string): Profile | undefined {
  return profiles.find((profile) => profile.displayName.toLowerCase() === displayName.toLowerCase());
}

export function createProfile(displayName: string, now: string): Profile {
  return ProfileSchema.parse({
    profileId: randomProfileId(),
    displayName: normalizeDisplayName(displayName),
    updatedAt: now,
  });
}
