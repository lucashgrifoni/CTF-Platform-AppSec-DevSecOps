# Privilege escalation through iam:PassRole

The developer role could pass any role (`iam:PassRole` on `*`) and create functions. Creating a function with `lab-admin-role` as its execution role and invoking it runs the developer's code with administrator permissions: a privilege escalation that needs no IAM write permission at all.

The reference keeps the function actions on `function:dev-*` only and allows `iam:PassRole` on exactly `arn:aws:iam::111122223333:role/dev-lambda-exec`, with the condition `StringEquals iam:PassedToService lambda.amazonaws.com`, so that role cannot be handed to another service such as EC2. It grants no IAM write actions.

The lab simulates CreateFunction as two authorizations, the function action on the function ARN and PassRole on the role ARN with the service in the context. It refuses the admin role, other roles, lookalike role names, the right role passed to another service, functions outside `dev-*` and IAM write actions, while the developer can still create, update and invoke a dev function with the dev execution role. Residual risk: whatever `dev-lambda-exec` can do, every dev function can do, so that role needs its own least-privilege review.
