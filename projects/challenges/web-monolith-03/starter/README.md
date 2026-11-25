# Display a search term as text

A search results page echoes the visitor's query in a paragraph. Someone searching for a tag name should see the characters they typed, including angle brackets and ampersands.

Edit the query slot in `result.html`. Keep the existing paragraph and its `Searched: ` prefix. Preserve every character of the query as visible text. The two slot forms supported by `render.cjs` behave differently in HTML. The lab only produces a string.

Validate your workspace with `ctf challenge validate web-monolith-03`.
