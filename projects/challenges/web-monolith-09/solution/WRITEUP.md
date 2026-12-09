# Preferences that cannot rewrite the process

## Root cause

The recursive merge followed `__proto__` and `constructor.prototype` keys into `Object.prototype` and wrote attacker values there, so every object in the process inherited them (prototype pollution). It also copied any type the client sent: strings where numbers or booleans were expected, and an `isAdmin` flag that was never a preference.

## Fix and rationale

The reference builds the result from scratch, reading each known field as an own property and accepting it only with the right type and range, otherwise using the default. Nothing from the input is merged, so special keys have no effect. Schema validation libraries (zod, ajv with `removeAdditional`) and `Object.create(null)` or `Map` for dynamic keys give the same guarantees.

## Regression checks

The lab checks `__proto__` and `constructor.prototype` pollution, client-set `isAdmin`, wrong types and out-of-range numbers, then valid preferences and malformed JSON.
