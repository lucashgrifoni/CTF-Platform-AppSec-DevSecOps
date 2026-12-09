# Four eyes means two different admins

Deleting a tenant in the lab console is irreversible, so it needs dual control: one admin requests it, a **different** admin approves it, then it runs. `dualControl.cjs` implements `request`, `approve` and `execute`, and an audit found that one admin can do all three alone.

Edit `dualControl.cjs` so that:

- only users with `role: "admin"` can request or approve;
- the approver is a different admin from the requester;
- nothing in the action itself (such as `preApproved: true`) counts as an approval;
- an approval is valid for 15 minutes (`clock()` gives the time in ms);
- an approved action runs once.

The normal flow, one admin requesting and another approving, keeps working.

Validate your workspace with `ctf challenge validate business-logic-11`.
