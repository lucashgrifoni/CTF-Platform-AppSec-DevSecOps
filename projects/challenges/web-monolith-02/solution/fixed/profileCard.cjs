// Renders a user's public profile card for the lab forum.
// profile: { displayName, bio, website, theme }
// Each value is encoded for the context it lands in: element text, a quoted attribute,
// a URL attribute, or a JavaScript string inside a script block.
const html = text => String(text ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function safeUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "#";
  } catch { return "#"; }
}

// JSON with <, > and & escaped cannot close the script element or start a comment.
const jsString = value => JSON.stringify(String(value ?? "")).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026")
  .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

const themes = new Set(["light", "dark", "amber"]);

exports.renderProfile = function renderProfile(profile) {
  const theme = themes.has(profile.theme) ? profile.theme : "light";
  return `<div class="card" data-theme="${html(theme)}">
  <h2>${html(profile.displayName)}</h2>
  <p>${html(profile.bio)}</p>
  <a href="${html(safeUrl(profile.website))}" rel="noopener noreferrer nofollow">Website</a>
  <script>window.profileName = ${jsString(profile.displayName)};</script>
</div>`;
};
