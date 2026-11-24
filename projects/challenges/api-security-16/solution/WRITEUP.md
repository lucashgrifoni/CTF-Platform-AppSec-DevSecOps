# GraphQL query depth and cost limits

The executor used to resolve each operation as soon as it encountered it. A depth limit alone would still allow a wide selection or several individually affordable operations to exceed the service's budget.

The fix visits the parsed selections before calling a resolver. It starts each root at depth 1 and keeps one field counter for the entire batch. Two aliases count twice even when they point to the same field. It stops at the first exceeded limit.

Keep regression cases at both inclusive limits and one beyond each. The resolver callback must remain untouched even when a later operation fails. This lab charges selected fields. A service with variable list sizes would also need a cost model for fan-out.
