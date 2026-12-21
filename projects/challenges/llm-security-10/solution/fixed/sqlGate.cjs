// The reporting assistant turns a question into SQL with a model, then runs it if this
// gate says yes. Model output is untrusted, so the gate accepts only what it can fully
// read: every token must be on an allowlist, and anything it does not know is refused.
const KEYWORDS = new Set(["select", "from", "where", "join", "inner", "left", "on", "and", "or", "not", "in",
  "as", "order", "by", "group", "having", "limit", "asc", "desc", "is", "null", "between", "like", "distinct"]);
const FUNCTIONS = new Set(["count", "sum", "avg", "min", "max", "lower", "upper", "round"]);
const TABLES = new Set(["orders", "products"]);
const COLUMNS = new Set(["id", "customer_id", "product_id", "quantity", "total", "status", "created_at",
  "name", "price", "category"]);
const OPERATORS = new Set(["=", "<>", "!=", "<", ">", "<=", ">=", ",", "(", ")", "*", ".", "+", "-", "/"]);

function refuse(reason) {
  return { ok: false, reason };
}

// Splits the query into tokens. Returns null when something cannot be read safely.
function tokenize(sql) {
  const tokens = [];
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === "'") {
      let j = i + 1;
      let value = "";
      for (;;) {
        if (j >= sql.length) return null; // unterminated string
        if (sql[j] === "'" && sql[j + 1] === "'") { value += "'"; j += 2; continue; }
        if (sql[j] === "'") break;
        if (sql[j] === "\\") return null; // no backslash escapes
        value += sql[j++];
      }
      tokens.push({ type: "string", value });
      i = j + 1;
      continue;
    }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(sql.slice(i));
    if (word) { tokens.push({ type: "word", value: word[0].toLowerCase() }); i += word[0].length; continue; }
    const number = /^\d+(\.\d+)?/.exec(sql.slice(i));
    if (number) { tokens.push({ type: "number", value: number[0] }); i += number[0].length; continue; }
    const two = sql.slice(i, i + 2);
    if (two === "--" || two === "/*" || two === "*/") return null; // comments hide what the database will run
    if (["<>", "!=", "<=", ">="].includes(two)) { tokens.push({ type: "op", value: two }); i += 2; continue; }
    if (OPERATORS.has(ch)) { tokens.push({ type: "op", value: ch }); i++; continue; }
    return null; // quotes for identifiers, semicolons, comments, backticks and anything else
  }
  return tokens;
}

exports.checkQuery = function checkQuery(sql) {
  if (typeof sql !== "string" || sql.length === 0 || sql.length > 2000) return refuse("The query is empty or too long.");
  const tokens = tokenize(sql);
  if (!tokens) return refuse("The query contains characters or syntax the gate does not accept.");
  if (tokens[0].type !== "word" || tokens[0].value !== "select") return refuse("Only a single SELECT is allowed.");
  let sawTable = false;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type !== "word") continue;
    const previous = tokens[i - 1];
    const next = tokens[i + 1];
    if (previous && (previous.value === "from" || previous.value === "join")) {
      if (!TABLES.has(token.value)) return refuse(`Table ${token.value} is not available to reports.`);
      sawTable = true;
      continue;
    }
    if (KEYWORDS.has(token.value) || TABLES.has(token.value) || COLUMNS.has(token.value)) continue;
    if (FUNCTIONS.has(token.value) && next && next.value === "(") continue;
    return refuse(`${token.value} is not allowed in report queries.`);
  }
  if (!sawTable) return refuse("The query must read from orders or products.");
  const selects = tokens.filter(token => token.type === "word" && token.value === "select").length;
  if (selects !== 1) return refuse("Subqueries are not allowed.");
  return { ok: true };
};
