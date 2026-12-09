# The database stays private

## Root cause

Three settings combined: `publicly_accessible = true` gave the instance a public endpoint, the security group allowed 5432 from `0.0.0.0/0`, and the subnets mapped public IPs. Any one of them weakens isolation, and together they put the database a password guess away from the internet.

## Fix and rationale

The reference sets `publicly_accessible = false`, turns off public IPs on the data subnets, and allows 5432 only from `aws_security_group.app`, so access follows the application servers wherever their addresses change. The data subnets should also have no route to an internet gateway, and administrators should reach the database through a bastion or Session Manager rather than a public endpoint.

## Regression checks

The lab checks the public endpoint, world and CIDR-based ingress on 5432, public IPs on the data subnets, and that the application security group still reaches the database in its subnet group.
