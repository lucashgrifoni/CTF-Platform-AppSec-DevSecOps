# Traffic that does not match the contract

The security review of the Orders API uses `openapi.json` as the source of truth. `findDrift(spec, observed)` in `contractTest.cjs` replays captured traffic against it in CI. It only compares literal paths, so `/orders/42` looks undocumented while a real debug endpoint and a response leaking a customer's SSN went unnoticed.

Edit `contractTest.cjs` so it reports, as `{ kind, method, path, detail }`:

- `undocumented-endpoint`: a path that matches no template (`/orders/{id}` matches `/orders/42`), a method the path does not document, or a status with no documented response;
- `undocumented-field`: a response field not in the schema's `properties`, including inside arrays and nested objects;
- `wrong-type`: a value whose type differs from the schema (`integer`, `string`, `object`, `array`...);
- `missing-required`: a required field that is absent.

Conforming traffic produces no findings. The values in the lab are fictional.

Validate your workspace with `ctf challenge validate api-security-09`.
