// Loads saved preferences for the lab app. `json` comes from the browser.
const defaults = { theme: "light", pageSize: 20, notifications: { email: true, sms: false }, isAdmin: false };

function merge(target, source) {
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === "object") {
      if (!target[key]) target[key] = {};
      merge(target[key], source[key]);
    } else {
      target[key] = source[key];
    }
  }
  return target;
}

exports.loadPreferences = function loadPreferences(json) {
  return merge(merge({}, defaults), JSON.parse(json));
};
