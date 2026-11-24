# Limit the context in a support prompt

The preview formats every field in the ticket. A private field added by another team then becomes part of the prompt automatically.

The fix constructs the two preview lines from the approved fields alone. Private fields are never serialized, including private fields nested in a new object. The result preserves useful context for a legitimate support request.

Keep fixtures with new and nested private fields, and compare the complete preview for more than one public ticket. The contract assumes the two public fields were classified upstream. It does not screen arbitrary free text for secrets.
