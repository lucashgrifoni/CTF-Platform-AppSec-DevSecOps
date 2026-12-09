// Money transfer handler for the lab bank's server-rendered pages.
// req: { method, query, body, headers: { origin?, referer? }, session: { userId, csrf } }
// transfer(from, to, amountCents) moves money. Returns { status }.
const { timingSafeEqual } = require("node:crypto");
const SITE = "https://bank.lab.test";

function sameSite(req) {
  const origin = req.headers?.origin;
  if (origin !== undefined) return origin === SITE;
  const referer = req.headers?.referer;
  if (referer !== undefined) { try { return new URL(referer).origin === SITE; } catch { return false; } }
  return false; // a state change with neither header is refused
}

exports.handleTransfer = function handleTransfer(req, transfer) {
  // Only a real POST changes state: no GET links, no _method override.
  if (String(req.method).toUpperCase() !== "POST") return { status: 405 };
  if (!req.session?.userId || !sameSite(req)) return { status: 403 };
  const given = Buffer.from(String(req.body?.csrfToken ?? ""));
  const expected = Buffer.from(String(req.session.csrf ?? ""));
  if (expected.length === 0 || given.length !== expected.length || !timingSafeEqual(given, expected)) return { status: 403 };
  const amount = Number(req.body.amountCents);
  if (!Number.isSafeInteger(amount) || amount <= 0 || typeof req.body.to !== "string") return { status: 400 };
  transfer(req.session.userId, req.body.to, amount);
  return { status: 303 };
};
