# Keep file paths inside the lab directory

## Root cause

Joining a name to the base directory normalizes path components but does not check where the result lands. Two sibling directories can also share the same text prefix.

## Fix and rationale

The reference resolver computes an absolute destination and asks how to reach it from the base. An initial parent component crosses the boundary. An absolute relative result indicates a different root. Both are rejected before the caller can use the path. An ordinary nested file keeps its original destination.

## Regression checks

Run the lab with a parent, a nested parent and a sibling whose name starts with the base directory's name. Keep the positive test for the exact nested file so an implementation that throws for every input fails. This exercise checks path names without following filesystem links.
