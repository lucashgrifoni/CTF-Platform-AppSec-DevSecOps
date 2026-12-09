// Server-side rendering for the lab app: the page embeds the initial state for the client.
exports.renderPage = function renderPage(state) {
  return `<!doctype html>
<html><head><title>Lab app</title></head>
<body>
<div id="root"></div>
<script>window.__INITIAL_STATE__ = ${JSON.stringify(state)};</script>
<script src="/app.js"></script>
</body></html>`;
};
