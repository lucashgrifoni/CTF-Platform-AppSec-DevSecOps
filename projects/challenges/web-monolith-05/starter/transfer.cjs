// Money transfer handler for the lab bank's server-rendered pages.
// req: { method, query, body, headers: { origin?, referer? }, session: { userId, csrf } }
// transfer(from, to, amountCents) moves money. Returns { status }.
exports.handleTransfer = function handleTransfer(req, transfer) {
  const params = req.method === "GET" ? req.query : req.body;
  const method = String(params._method || req.method).toUpperCase();
  if (method !== "POST" && method !== "GET") return { status: 405 };
  transfer(req.session.userId, params.to, Number(params.amountCents));
  return { status: 303 };
};
