# Secrets and authority in the system prompt

The system prompt carried a staff discount code, a manager approval code and an instruction to give the discount to anyone who claimed to work at the store. Models often repeat their instructions when asked to translate, summarize or reprint them, so both codes were one request away from any customer, and the discount and refund checks trusted those codes as proof of authority.

The reference removes every code from the prompt, which keeps only the assistant's role and a note that discounts and refunds are decided elsewhere. `staffDiscount` reads `session.role` set at sign-in, and `refundDecision` approves refunds up to 500 and marks larger ones `needs-manager`, so no code exists to leak.

The lab builds prompts for several extraction requests and replays them through a simulated model that repeats its whole prompt, then checks no code or rule text appears, that customers get no discount whatever they send, and that large refunds always wait for a manager, while staff discounts, small refunds and normal answers still work. Residual risk: the session role is only as trustworthy as the sign-in that sets it.
