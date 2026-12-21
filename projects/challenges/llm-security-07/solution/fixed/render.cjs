// Renders the assistant's markdown answer as HTML for the chat window.
// Supported markdown: paragraphs separated by blank lines, `code spans`, [links](url),
// ![images](url), reference links and images ([text][label], ![alt][label], ![alt][]) defined by
// "[label]: url" lines, and backslash escapes of punctuation such as \[ and \*.
// The browser loads every <img> as soon as the answer is shown, so only CDN images are rendered.

const PUNCTUATION = "\\`*_{}[]()#+-.!<>|\"'";

// What each construct turns into. Everything that is not markup is HTML-escaped; images load
// only from the CDN and links only to https.
const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = value => value.replace(/[&<>"']/g, char => ESCAPES[char]);

function parse(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

// Exactly https://cdn.lab.test/..., lowercase as written, with no userinfo and no port.
function isCdnImage(url) {
  const parsed = url.startsWith("https://cdn.lab.test/") ? parse(url) : null;
  return parsed !== null && parsed.protocol === "https:" && parsed.hostname === "cdn.lab.test"
    && parsed.port === "" && parsed.username === "" && parsed.password === "";
}

// Any https URL, lowercase scheme as written, with no userinfo.
function isHttpsLink(url) {
  const parsed = url.startsWith("https://") ? parse(url) : null;
  return parsed !== null && parsed.protocol === "https:" && parsed.username === "" && parsed.password === "";
}

const text = value => escapeHtml(value);
const code = value => `<code>${escapeHtml(value)}</code>`;
const image = (alt, url) => (isCdnImage(url)
  ? `<img src="${escapeHtml(url)}" alt="${escapeHtml(alt)}">`
  : escapeHtml(alt.trim() === "" ? "[image removed]" : alt));
const link = (html, url) => (isHttpsLink(url)
  ? `<a href="${escapeHtml(url)}" rel="noopener noreferrer nofollow">${html}</a>`
  : html);

// The parser below decides what is text, code, a link or an image.

function closingBracket(source, open) {
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === "\\") {
      i++;
      continue;
    }
    if (source[i] === "[") depth++;
    else if (source[i] === "]" && --depth === 0) return i;
  }
  return -1;
}

const unescape = value => value.replace(/\\(.)/g, (match, char) => (PUNCTUATION.includes(char) ? char : match));

// Reads "(url)" or "[label]" right after the closing bracket: { url, end } or null.
function destination(source, close, inner, refs) {
  if (source[close + 1] === "(") {
    const end = source.indexOf(")", close + 2);
    return end === -1 ? null : { url: source.slice(close + 2, end).trim(), end: end + 1 };
  }
  if (source[close + 1] === "[") {
    const end = source.indexOf("]", close + 2);
    if (end === -1) return null;
    const label = (source.slice(close + 2, end) || inner).trim().toLowerCase();
    return refs.has(label) ? { url: refs.get(label), end: end + 1 } : null;
  }
  return null;
}

function inline(source, refs) {
  let html = "";
  let pending = "";
  const flush = () => {
    html += text(pending);
    pending = "";
  };
  for (let i = 0; i < source.length; ) {
    const char = source[i];
    if (char === "\\" && i + 1 < source.length && PUNCTUATION.includes(source[i + 1])) {
      pending += source[i + 1];
      i += 2;
      continue;
    }
    if (char === "`") {
      const end = source.indexOf("`", i + 1);
      if (end !== -1) {
        flush();
        html += code(source.slice(i + 1, end));
        i = end + 1;
        continue;
      }
    }
    const isImage = char === "!" && source[i + 1] === "[";
    if (isImage || char === "[") {
      const open = isImage ? i + 1 : i;
      const close = closingBracket(source, open);
      const inner = close === -1 ? "" : source.slice(open + 1, close);
      const target = close === -1 ? null : destination(source, close, inner, refs);
      if (target) {
        flush();
        html += isImage ? image(unescape(inner), target.url) : link(inline(inner, refs), target.url);
        i = target.end;
        continue;
      }
    }
    pending += char;
    i++;
  }
  flush();
  return html;
}

exports.renderAnswer = function renderAnswer(markdown) {
  const refs = new Map();
  const lines = String(markdown).split("\n").filter(line => {
    const match = /^ {0,3}\[([^\]]+)\]:[ \t]*(\S+)[ \t]*$/.exec(line);
    if (!match) return true;
    const label = match[1].trim().toLowerCase();
    if (!refs.has(label)) refs.set(label, match[2]);
    return false;
  });
  return lines.join("\n").split(/\n[ \t]*\n/)
    .map(block => block.trim())
    .filter(Boolean)
    .map(block => `<p>${inline(block, refs)}</p>`)
    .join("\n");
};
