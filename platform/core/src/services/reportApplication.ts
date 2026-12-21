import { buildPlayerActivity } from "../domain/activity";
import { buildPlayerReport, type PlayerReport } from "../domain/report";
import { renderReportHtml } from "../domain/reportHtml";
import { getStateDir } from "../infrastructure/state/statePaths";
import { loadCatalog } from "./internal/catalogService";
import { listProgressForProfile } from "./internal/progressService";
import { prepareProgressionSnapshot } from "./progressionApplication";

/**
 * The active player's progress report: the data, and the same data as one self-contained
 * HTML document. Reads only; writes nothing.
 */
export async function getPlayerReport(params: {
  stateDir?: string;
  profileId: string;
  /** Defaults to now; fixed by tests. */
  generatedAt?: string;
  /** IANA time zone for the dates in the HTML; defaults to the machine's. */
  timeZone?: string;
}): Promise<{ report: PlayerReport; html: string }> {
  const stateDir = params.stateDir ?? getStateDir();
  const snapshot = (await prepareProgressionSnapshot({ stateDir, profileId: params.profileId }))();
  const catalog = await loadCatalog(stateDir);
  const progress = await listProgressForProfile({ stateDir, profileId: params.profileId });
  const activity = buildPlayerActivity({
    profileId: params.profileId,
    progress,
    completions: snapshot.completions,
    badges: snapshot.progression.badges,
    titles: new Map(catalog.challenges.map((c) => [c.id, c.title])),
  });
  const report = buildPlayerReport({
    profile: { profileId: params.profileId, displayName: snapshot.progression.displayName },
    generatedAt: params.generatedAt ?? new Date().toISOString(),
    catalog: { version: catalog.version, projects: catalog.projects, challenges: catalog.challenges },
    level: snapshot.progression.level,
    xp: snapshot.progression.xp,
    badges: snapshot.progression.badges,
    rank: { position: snapshot.rank, of: snapshot.participants },
    completions: snapshot.completions,
    progress,
    activity: activity.events,
  });
  return { report, html: renderReportHtml(report, { timeZone: params.timeZone }) };
}
