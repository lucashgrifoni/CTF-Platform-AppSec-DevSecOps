// Builds an incident timeline from three log sources for one session.
// sources: { vpn: [...], app: [...], db: [...] } with different timestamp formats:
//   vpn: { time: "2026-12-09 11:02:13 -03:00", user, session, action }
//   app: { ts: 1765288940000, user, session, action }           (epoch ms, UTC)
//   db:  { timestamp: "2026-12-09T14:05:02Z", user, session, statement }
// Returns entries [{ at: ISO string, source, action }] in time order.
exports.timeline = function timeline(sources, session) {
  const all = [
    ...sources.vpn.map(e => ({ at: e.time, source: "vpn", action: e.action, session: e.session })),
    ...sources.app.map(e => ({ at: String(e.ts), source: "app", action: e.action, session: e.session })),
    ...sources.db.map(e => ({ at: e.timestamp, source: "db", action: e.statement, session: e.session })),
  ];
  return all.filter(e => e.session === session && e.at).sort((a, b) => (a.at < b.at ? -1 : 1));
};
