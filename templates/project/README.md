# Template: project (vulnerable base)

A **project** groups 12 base challenges, plus any extra missions, in the product view. Suggested structure in `projects/`:

```text
projects/
  catalog/master-challenge-matrix.json
  challenges/<challengeId>/   # challenge packages
```

For additional **target code** (fictional application), create for example:

```text
projects/bases/<projectId>/   # future evolution — not yet required in the core
```

Document in the catalog which challenge references which base when this layer exists.
