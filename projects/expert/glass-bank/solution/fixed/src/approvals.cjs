// Vault opening needs two approvals. `request` is { requestedBy, approvals: [accountId, ...] };
// `approvers` lists the accounts allowed to approve. Returns true when the opening may proceed.

exports.isOpeningApproved = function isOpeningApproved(request, { approvers }) {
  const requester = String(request.requestedBy || "").toLowerCase();
  // Two different people, both on the approver list, neither of them the requester.
  const people = new Set(
    (request.approvals || [])
      .map((id) => String(id).trim().toLowerCase())
      .filter((id) => approvers.includes(id) && id !== requester),
  );
  return people.size >= 2;
};
