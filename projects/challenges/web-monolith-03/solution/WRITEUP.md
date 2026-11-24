# Render the search term inside a text node

## Root cause

The raw slot inserts the query verbatim between the paragraph tags. The parser can interpret parts of the query as markup or as character references, changing what the reader sees.

## Fix and rationale

Change the raw slot to `{{query}}`. For this paragraph, the renderer encodes ampersands first and then angle brackets. A search for the literal characters `&lt;` therefore keeps that spelling on screen. This rule applies to HTML text. Other contexts, such as a URL, have different requirements.

## Regression checks

Compare the full paragraph for an opening tag, a closing tag and an entity-shaped query. Also check an ordinary term and a name containing an ampersand. Removing the slot or hiding all results loses legitimate searches.
