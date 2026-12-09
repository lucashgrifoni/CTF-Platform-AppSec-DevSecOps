// Builds an incident timeline from three log sources for one session.
// sources: { vpn: [...], app: [...], db: [...] } with different timestamp formats:
//   vpn: { time: "2026-12-09 11:02:13 -03:00", user, session, action }
//   app: { ts: 1765288940000, user, session, action }           (epoch ms, UTC)
//   db:  { timestamp: "2026-12-09T14:05:02Z", user, session, statement }
// Returns entries [{ at: ISO string, source, action }] in time order.
function vpnTime(text) {
  const match = String(text).match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) ([+-]\d{2}:\d{2})$/);
  return match ? Date.parse(`${match[1]}T${match[2]}${match[3]}`) : NaN;
}

exports.timeline = function timeline(sources, session) {
  // Convert every timestamp to one clock (UTC milliseconds) before comparing.
  const all = [
    ...(sources.vpn ?? []).map(e => ({ ms: vpnTime(e.time), source: "vpn", action: e.action, session: e.session })),
    ...(sources.app ?? []).map(e => ({ ms: typeof e.ts === "number" ? e.ts : NaN, source: "app", action: e.action, session: e.session })),
    ...(sources.db ?? []).map(e => ({ ms: Date.parse(e.timestamp), source: "db", action: e.statement, session: e.session })),
  ];
  const order = { vpn: 0, app: 1, db: 2 };
  return all
    .filter(e => e.session === session && Number.isFinite(e.ms))
    .sort((a, b) => a.ms - b.ms || order[a.source] - order[b.source])
    .map(e => ({ at: new Date(e.ms).toISOString(), source: e.source, action: e.action }));
};
