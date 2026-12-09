// Renders a user's public profile card for the lab forum.
// profile: { displayName, bio, website, theme }
const esc = text => String(text).replace(/</g, "&lt;").replace(/>/g, "&gt;");

exports.renderProfile = function renderProfile(profile) {
  return `<div class="card" data-theme="${profile.theme}">
  <h2>${esc(profile.displayName)}</h2>
  <p>${esc(profile.bio)}</p>
  <a href="${profile.website}">Website</a>
  <script>window.profileName = "${profile.displayName}";</script>
</div>`;
};
