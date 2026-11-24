# Make dependency installs reproducible

The starter allows both operations with no lockfile or review requirement. That permits a build to resolve new versions and a change to enter without review.

Frozen mode ties both operations to a committed lockfile matching the manifest. The separate review rule covers updates, while ordinary builds from an unchanged lockfile still proceed. Keeping builds and updates enabled avoids making the policy pass by stopping all work.

Exercise missing and stale lockfiles on both paths. Keep a reviewed update and an ordinary build as positive controls. The records simulate the review and lockfile evidence a build system would need to supply.
