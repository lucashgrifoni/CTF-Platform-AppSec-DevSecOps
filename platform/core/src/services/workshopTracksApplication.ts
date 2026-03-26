import {
  WorkshopTrackSchema,
  WorkshopTracksStateSchema,
  type WorkshopTrack,
  type WorkshopTracksState,
} from "@appsec/contracts";

import { getStateDir, workshopTracksPath } from "../infrastructure/state/statePaths";
import { jsonFileStore } from "../infrastructure/state/jsonFileStore";

function nowIso(): string {
  return new Date().toISOString();
}

async function loadState(stateDir: string): Promise<WorkshopTracksState> {
  const raw = await jsonFileStore.readJsonFile<unknown>(workshopTracksPath(stateDir));
  if (!raw) return WorkshopTracksStateSchema.parse({ contractVersion: 1, activeTrackId: null, tracks: [] });
  return WorkshopTracksStateSchema.parse(raw);
}

async function saveState(stateDir: string, state: WorkshopTracksState): Promise<void> {
  await jsonFileStore.writeJsonAtomic(workshopTracksPath(stateDir), state);
}

export async function workshopTrackCreate(params: {
  trackId: string;
  title: string;
  filter: WorkshopTrack["filter"];
  notes?: string;
}): Promise<WorkshopTrack> {
  const stateDir = getStateDir();
  const state = await loadState(stateDir);
  if (state.tracks.some((t) => t.trackId === params.trackId)) {
    throw new Error(`Workshop trackId já existe: ${params.trackId}`);
  }
  const createdAt = nowIso();
  const track = WorkshopTrackSchema.parse({
    contractVersion: 1,
    trackId: params.trackId,
    title: params.title,
    createdAt,
    updatedAt: createdAt,
    filter: params.filter,
    notes: params.notes,
  });
  await saveState(stateDir, WorkshopTracksStateSchema.parse({ ...state, tracks: [...state.tracks, track] }));
  return track;
}

export async function workshopTrackList(): Promise<WorkshopTrack[]> {
  const stateDir = getStateDir();
  const state = await loadState(stateDir);
  return [...state.tracks].sort((a, b) => a.trackId.localeCompare(b.trackId));
}

export async function workshopTrackActivate(params: { trackId: string }): Promise<WorkshopTrack> {
  const stateDir = getStateDir();
  const state = await loadState(stateDir);
  const track = state.tracks.find((t) => t.trackId === params.trackId);
  if (!track) throw new Error(`Track não encontrado: ${params.trackId}`);
  await saveState(stateDir, WorkshopTracksStateSchema.parse({ ...state, activeTrackId: params.trackId }));
  return track;
}

export async function workshopTrackGetActive(): Promise<{ activeTrackId: string | null; track: WorkshopTrack | null }> {
  const stateDir = getStateDir();
  const state = await loadState(stateDir);
  const id = state.activeTrackId ?? null;
  const track = id ? state.tracks.find((t) => t.trackId === id) ?? null : null;
  return { activeTrackId: id, track };
}

