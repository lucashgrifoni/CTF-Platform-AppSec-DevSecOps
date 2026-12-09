// Minimal document store used by the lab API. Do not edit: it behaves like a NoSQL driver
// and supports query operators such as $ne, $gt, $regex, $in and $where.
function matchValue(value, condition) {
  if (condition && typeof condition === "object" && !Array.isArray(condition)) {
    return Object.entries(condition).every(([op, arg]) => {
      if (op === "$ne") return value !== arg;
      if (op === "$gt") return value > arg;
      if (op === "$gte") return value >= arg;
      if (op === "$lt") return value < arg;
      if (op === "$in") return Array.isArray(arg) && arg.includes(value);
      if (op === "$regex") return new RegExp(arg).test(String(value));
      if (op === "$exists") return (value !== undefined) === Boolean(arg);
      return false;
    });
  }
  return value === condition;
}
exports.createDb = function createDb(docs) {
  return {
    findOne(query) {
      return docs.find(doc => Object.entries(query).every(([field, condition]) =>
        field === "$where" ? Boolean(condition) : matchValue(doc[field], condition))) ?? null;
    },
  };
};
