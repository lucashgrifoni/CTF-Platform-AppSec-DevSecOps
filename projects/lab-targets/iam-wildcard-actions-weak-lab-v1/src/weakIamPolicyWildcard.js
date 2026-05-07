/**
 * Lab-only: intentionally weak IAM-style policy document — wildcard Action (educational).
 * Theregns with iac-security-04 theme: replace * with scoped actions + resource constraints.
 */

module.exports = {
  weakIamPolicyDocument: {
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "LabInsecureWildcard",
        Effect: "Allow",
        Action: "*",
        Resource: "*",
      },
    ],
  },
};
