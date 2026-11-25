// The import service's small XML reader. Not part of the exercise: you do not need to change it.
// Supports elements, text, the five predefined escapes, numeric character references and,
// when allowed, a DOCTYPE with internal entities and SYSTEM entities. SYSTEM entities are read
// from `files`, the lab's in-memory view of the server's files (a "file://" prefix is ignored).
//
// parseXml(xml, { allowDoctype, resolveEntities, files }) returns nested objects: an element with
// child elements becomes an object, a leaf element becomes its text. It throws on a DOCTYPE when
// `allowDoctype` is false.

const PREDEFINED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function parseXml(xml, { allowDoctype = false, resolveEntities = false, files = {} } = {}) {
  let text = String(xml).replace(/^\s*<\?xml[^>]*\?>/, "");
  const entities = {};

  const doctype = /^\s*<!DOCTYPE\s+[\w.-]+\s*(?:\[([\s\S]*?)\])?\s*>/.exec(text);
  if (doctype) {
    if (!allowDoctype) throw new Error("DOCTYPE is not allowed");
    for (const m of (doctype[1] || "").matchAll(/<!ENTITY\s+([\w.-]+)\s+(?:SYSTEM\s+"([^"]*)"|"([^"]*)")\s*>/g)) {
      entities[m[1]] = m[2] !== undefined ? { system: m[2] } : { value: m[3] };
    }
    text = text.slice(doctype[0].length);
  }

  function expand(value, depth) {
    return value.replace(/&(#x[0-9a-fA-F]+|#\d+|[\w.-]+);/g, (whole, ref) => {
      if (ref[0] === "#") {
        const code = ref[1] === "x" ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
        return String.fromCodePoint(code);
      }
      if (Object.prototype.hasOwnProperty.call(PREDEFINED, ref)) return PREDEFINED[ref];
      if (!resolveEntities || !Object.prototype.hasOwnProperty.call(entities, ref)) return whole;
      if (depth > 10) throw new Error("entity nesting too deep");
      const entity = entities[ref];
      if (entity.system !== undefined) {
        const file = entity.system.replace(/^file:\/\//, "");
        return Object.prototype.hasOwnProperty.call(files, file) ? String(files[file]) : "";
      }
      return expand(entity.value, depth + 1);
    });
  }

  const root = { children: {} };
  const stack = [root];
  for (const token of text.matchAll(/<(\/?)([A-Za-z_][\w.-]*)[^>]*?(\/?)>|([^<]+)/g)) {
    const [, closing, name, selfClosing, chars] = token;
    const top = stack[stack.length - 1];
    if (chars !== undefined) {
      top.text = (top.text || "") + expand(chars, 0);
    } else if (closing) {
      const node = stack.pop();
      const parent = stack[stack.length - 1];
      if (!parent || node.name !== name) throw new Error(`unexpected closing tag </${name}>`);
      parent.children[name] = Object.keys(node.children).length > 0 ? node.children : (node.text || "").trim();
    } else if (selfClosing) {
      top.children[name] = "";
    } else {
      stack.push({ name, children: {} });
    }
  }
  if (stack.length !== 1) throw new Error("unclosed element");
  return root.children;
}

module.exports = { parseXml };
