// Server-side rendering for the lab app: the page embeds the initial state for the client.
// Only what the page needs is embedded, and the JSON is escaped for an HTML script block.
function publicState(state) {
  const user = state?.user ?? {};
  return {
    user: { id: user.id, displayName: user.displayName, avatarUrl: user.avatarUrl },
    feed: Array.isArray(state?.feed) ? state.feed.map(post => ({ id: post.id, title: post.title, author: post.author })) : [],
  };
}

const forScript = value => JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

exports.renderPage = function renderPage(state) {
  return `<!doctype html>
<html><head><title>Lab app</title></head>
<body>
<div id="root"></div>
<script>window.__INITIAL_STATE__ = ${forScript(publicState(state))};</script>
<script src="/app.js"></script>
</body></html>`;
};
