// Vault opening needs two approvals. `request` is { requestedBy, approvals: [accountId, ...] };
// `approvers` lists the accounts allowed to approve. Returns true when the opening may proceed.

exports.isOpeningApproved = function isOpeningApproved(request, { approvers }) {
  const approvals = (request.approvals || []).map((id) => String(id).toLowerCase());
  const known = approvals.filter((id) => approvers.includes(id));
  return known.length >= 2;
};
