// The application supplies parsed selections. No query parser or external service is involved.
const store = {
  users: [{ name: "Ada", orders: [{ items: [{ product: {
    name: "Notebook", reviews: [{ rating: 4 }],
  } }] }] }],
};

function project(record, fields, onResolve) {
  const result = Object.create(null);
  for (const { field, alias = field, select } of fields) {
    onResolve(field);
    const value = Object.hasOwn(record, field) ? record[field] : null;
    if (!select) result[alias] = typeof value === "object" ? null : value;
    else if (Array.isArray(value)) result[alias] = value.map(row => project(row, select, onResolve));
    else result[alias] = project(value, select, onResolve);
  }
  return result;
}

const MAX_DEPTH = 5;
const MAX_COST = 12;

exports.execute = function execute(operations, onResolve = () => {}) {
  let cost = 0;
  function withinBudget(fields, depth) {
    if (depth > MAX_DEPTH || !Array.isArray(fields) || fields.length === 0) return false;
    for (const { select } of fields) {
      cost += 1;
      if (cost > MAX_COST || (select && !withinBudget(select, depth + 1))) return false;
    }
    return true;
  }

  if (!operations.every(fields => withinBudget(fields, 1))) return { ok: false };
  return { ok: true, data: operations.map(fields => project(store, fields, onResolve)) };
};
