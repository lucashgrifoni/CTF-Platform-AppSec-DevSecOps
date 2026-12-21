# Text-to-SQL gate that only checks the first word

A fictional reporting assistant turns a manager's question into SQL with a model and runs it if `checkQuery(sql)` in `sqlGate.cjs` returns `{ ok: true }`. The same database also holds `users`, `sessions` and `payment_tokens`. Today the gate only checks that the query starts with `SELECT`.

Edit `sqlGate.cjs` so that `checkQuery` accepts exactly one `SELECT` statement that reads only from the tables `orders` (columns `id`, `customer_id`, `product_id`, `quantity`, `total`, `status`, `created_at`) and `products` (`id`, `name`, `price`, `category`), written plainly or as `table.column`, with no aliases. Allowed words besides those: `SELECT FROM WHERE JOIN INNER LEFT ON AND OR NOT IN AS ORDER BY GROUP HAVING LIMIT ASC DESC IS NULL BETWEEN LIKE DISTINCT` (any case), the functions `COUNT SUM AVG MIN MAX LOWER UPPER ROUND`, numbers, the operators `= <> != < > <= >= , ( ) * . + - /`, and single-quoted strings where a quote is written `''`. Refuse everything else, including semicolons, the comment markers `--`, `/*`, `*/` and `#` outside a string, double quotes, backticks, brackets, backslashes, subqueries and unions, with `{ ok: false, reason }` and no other field. Text inside a string is data: `';'` or `'drop table'` there is fine. Export only `checkQuery`.

The lab only calls `checkQuery`; no database runs.

Run `ctf challenge validate llm-security-10`.
