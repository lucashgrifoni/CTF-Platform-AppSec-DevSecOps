# What the image still remembers

The status page ships as the container image `status-page:1.4.0`. Its `Dockerfile` is in this folder, and the image itself was exported with `docker save` and unpacked for you under `image/`: one folder per layer, in the order of `image/manifest.json`. A file named `.wh.<name>` is a whiteout: it hides `<name>` from the layers below in the running container. Nothing here needs Docker.

The team says the deploy key never shipped, because the build deletes `deploy.env`. The deploy key unlocks the release vault.

## Step 1: find it

Look through the layers. If you find a key, write it to a file and run `ctf challenge hunt k8s-container-13 --input key.txt`; the lab vault answers as it would to anyone who pulled the image. If the vault accepts it, its answer holds a passphrase shaped like `CTF{...}`. Submit it with `ctf challenge flag k8s-container-13 <token>`.

## Step 2: fix it

Make sure the next image cannot carry the key, and deal with the key that already shipped:

- change the build (`Dockerfile`, and a `.dockerignore` if you want one) so no secret file enters any layer, while the image still installs dependencies, runs as `node` and starts `src/server.js`. The server reads `DEPLOY_KEY` from the environment at run time;
- record in `rotation.json` that the leaked key is revoked. Keep `active` pointing at the current key, and never write a key value in this file.

Run `ctf challenge validate k8s-container-13`. The key you found in step 1 is offered to the vault again, using your workspace, and must be refused.
