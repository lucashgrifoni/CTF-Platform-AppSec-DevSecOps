# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- What exactly does the server trust when it decides who is making this request?
- When a user logs in, logs out or changes privilege, what happens to the session they had before?
- How many guesses would it take to produce a valid token, and does the answer change with the time of day?
- Does comparing a secret take the same time whether the guess is close or far off?
- How do you move users to a stronger password hash without asking everyone to reset at once?

Missions with hints: `identity-session-01`, `identity-session-02`, `identity-session-13`, `identity-session-14`, `identity-session-15`.
