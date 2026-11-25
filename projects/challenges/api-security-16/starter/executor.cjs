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

exports.execute = function execute(operations, onResolve = () => {}) {
  return { ok: true, data: operations.map(fields => project(store, fields, onResolve)) };
};
