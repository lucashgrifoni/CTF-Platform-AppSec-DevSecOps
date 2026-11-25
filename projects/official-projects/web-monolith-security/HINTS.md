# Hints

Questions to keep in mind across this project. Each mission also has three free hints, from gentle to specific:

```
ctf challenge hint <challengeId> 1
```

- Where does user input cross into a different language here: HTML, SQL, a shell, a template, XML, a file path?
- For each of those crossings, does the code build a string or pass a value through an API that keeps data and code apart?
- Where does a path the user names end up on disk, and what checks where it actually lands?
- Which features of a parser or engine are switched on by default that this feature never needs?
- What would a legitimate user lose if the fix simply blocked the input?

Missions with hints: `fix-path-traversal-01`, `web-monolith-03`, `web-monolith-07`, `web-monolith-13`, `web-monolith-14`, `web-monolith-15`, `web-monolith-16`.
