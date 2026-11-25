// The shop's small template engine. Not part of the exercise: you do not need to change it.
// `{{ a.b.c }}` is replaced by that property path in the context; anything else is copied as is.
// Rendering is one pass: text that comes out of a placeholder is never rendered again.

function lookup(context, dottedPath) {
  let value = context;
  for (const key of dottedPath.split(".")) {
    if (value === null || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key)) return "";
    value = value[key];
  }
  return value === null || typeof value === "object" ? "" : String(value);
}

exports.render = function render(source, context) {
  return String(source).replace(/\{\{\s*([A-Za-z_][\w.]*)\s*\}\}/g, (_, dottedPath) => lookup(context, dottedPath));
};
