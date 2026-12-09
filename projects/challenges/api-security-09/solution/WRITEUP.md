# Traffic that does not match the contract

## Root cause

The check compared exact path strings and nothing else. Templated paths looked undocumented, so the report was noise, while the real problems (an undocumented debug route, an extra field carrying personal data, a wrong type) were never examined. Reviews and scanners that trust the contract miss whatever it does not describe (OWASP API9:2023, improper inventory management).

## Fix and rationale

The reference turns path templates into anchored patterns, checks the method and status, and walks the response against the schema, reporting extra and missing fields and wrong types at any depth. Running it on real traffic in CI keeps the contract honest. Rejecting undocumented fields at the edge, or generating serializers from the schema, prevents the leak itself.

## Regression checks

The lab feeds a debug endpoint, an extra field, a nested extra field, a wrong type and an undocumented method (all reported), then conforming traffic on templated paths (nothing) and a missing required field (reported).
