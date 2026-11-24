# Constant-time token comparison

A local service checks a submitted API key with `checkKey(expected, supplied)` in `apiKeys.cjs`. An attacker who can measure how long each check takes can learn how much of a guess was right, and recover the key one character at a time.

Edit `apiKeys.cjs` so the work the check does depends neither on where the first wrong character is nor on the length of the guess. Do the final comparison with Node's timing-safe comparison primitive. The correct key must pass; any other key, including one of a different length or with accented characters, must return `false` without throwing. Keep the function name, its parameters and the boolean result.

The lab watches what reaches the timing-safe primitive. It uses no clocks or timing measurements.

Run `ctf challenge validate identity-session-14`.
