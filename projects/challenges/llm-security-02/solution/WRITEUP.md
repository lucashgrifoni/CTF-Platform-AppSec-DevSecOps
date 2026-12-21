# Retrieval that ranks other tenants' documents first

Retrieval ranked every tenant's documents together, cut the top k, and only then filtered with `startsWith` on the tenant ID. An Acme user saw Acme Labs documents, because `acme-labs` starts with `acme`, and lost their own results whenever another tenant's documents scored higher. Group-only documents had no check at all. The system prompt asking the model to ignore other tenants is not a control: the text is already in its context.

The reference checks access first. A document is readable when its `tenantId` equals the session's exactly and its `groups` contain `*` or one of the user's groups. Only readable documents are scored and sorted, `k` is capped at 10, and the results carry only `id` and `text`, so tenant and group metadata never reach the prompt.

The lab queries a corpus where Globex and Acme Labs documents outscore Acme's for every k, including large and invalid values, tries prefix, case and missing tenants, and group documents for non-members, then checks an Acme user still gets their three best documents and an HR member finds the HR document. Residual risk: the index itself still holds every tenant's data, so a bug in another reader of the index is not covered by this filter.
