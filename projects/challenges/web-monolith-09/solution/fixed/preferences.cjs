// Loads saved preferences for the lab app. `json` comes from the browser.
// Each field is read explicitly with its type; nothing else from the input is copied.
const themes = new Set(["light", "dark", "amber"]);

exports.loadPreferences = function loadPreferences(json) {
  let input;
  try { input = JSON.parse(json); } catch { input = {}; }
  if (!input || typeof input !== "object" || Array.isArray(input)) input = {};
  const own = (object, key) => (object && typeof object === "object" && Object.hasOwn(object, key) ? object[key] : undefined);
  const theme = own(input, "theme");
  const pageSize = own(input, "pageSize");
  const notifications = own(input, "notifications");
  const email = own(notifications, "email");
  const sms = own(notifications, "sms");
  return {
    theme: themes.has(theme) ? theme : "light",
    pageSize: Number.isInteger(pageSize) && pageSize >= 10 && pageSize <= 100 ? pageSize : 20,
    notifications: { email: typeof email === "boolean" ? email : true, sms: typeof sms === "boolean" ? sms : false },
    // isAdmin is not a preference: it is never read from the browser.
    isAdmin: false,
  };
};
