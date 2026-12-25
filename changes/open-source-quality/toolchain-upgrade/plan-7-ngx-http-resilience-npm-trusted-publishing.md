# Plan: Publish through npm trusted publishing on Node 24

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 7.
PR: <GitHub URL, added once the PR exists>.

Builds after plan 6. `publish.yml` still runs on Node 16 and authenticates with the `NPM_TOKEN` secret, which npm revoked with all classic tokens on 2025-12-09. So no release can publish today.

## Files that change

- `.github/workflows/publish.yml`:
  - Grants the job `id-token: write` and `contents: read`, so npm can swap GitHub's OIDC token for a one-time publish token.
  - setup-node moves before install, reads Node from `.nvmrc` and sets the npm registry.
  - A step fails the job when the release tag isn't `v` plus the version in `packages/ngx-http-resilience/package.json`.
  - Publish runs with no `NODE_AUTH_TOKEN`. A GitHub prerelease publishes under npm's `next` tag; a full release under `latest`.
  - `nx-set-shas` is removed. Every action moves to its latest major.
- `packages/ngx-http-resilience/package.json` — gains a `repository` field pointing at `https://github.com/ebh/ngx-http-resilience`. npm rejects a provenance publish when this doesn't match the repo that built it.

## Order of work

1. On npmjs.com, add a trusted publisher to `ngx-http-resilience`: owner `ebh`, repo `ngx-http-resilience`, workflow `publish.yml`, no environment.
2. Add the `repository` field. Build the library and check the field is in the built `package.json`.
3. Rewrite `publish.yml`.
4. Run `npm publish --dry-run` from `dist/packages/ngx-http-resilience` locally on Node 24, to check the package contents.
5. Raise the PR. CI doesn't run `publish.yml`, so review it by reading.
6. After merge, set the library's version to `2.0.0-rc.0` on a branch, merge it, and cut GitHub prerelease `v2.0.0-rc.0`. Read the workflow run.
7. On npmjs.com, set the package to require 2FA and disallow tokens. Delete the `NPM_TOKEN` secret from the GitHub repo.

## Decisions

- A GitHub prerelease publishes under npm's `next` tag, so `npm install ngx-http-resilience` never picks it up. This lets step 6 prove trusted publishing works before 2.0.0, whose release notes are left to `contributor-docs/`. Proving it with the real 2.0.0 release was rejected because it ties this PR to that work. A dry run was rejected because it never exchanges the OIDC token, the part most likely to break.
- The workflow fails when the release tag and the library version differ. A mistyped tag would otherwise publish a version nobody meant, and npm never lets a version number be reused.
- The trusted publisher names no GitHub environment. An environment adds a manual approval gate, which buys nothing with one maintainer who already chooses when to cut a release.
- Once the rc publishes, the package disallows token publishing and the `NPM_TOKEN` secret is deleted. Trusted publishing then is the only way to publish, so a leaked token can't.
- `nx-set-shas` is removed. It only sets the base for `nx affected`, and the workflow runs `nx run-many`, which ignores it.

## Risks

- Trusted publishing needs npm 11.5.1 or later. Every current Node 24 release ships with a newer npm, and `.nvmrc` holds `24` so CI takes a current one. If the run's npm is older, add a step that installs the latest npm before publish.
- The `repository` URL must match the GitHub repo exactly, or npm rejects the publish with a provenance error. Step 2 checks the built `package.json`, and step 6's run is the real test.
- The `2.0.0-rc.0` bump in step 6 is a separate small change after this PR. If it is forgotten, the tag check in the workflow fails the run, which is the check doing its job.

## Proof

- The local dry run in step 4 lists the expected files, and the built `package.json` has the `repository` field.
- The `v2.0.0-rc.0` prerelease run passes, with no token secret used.
- `npm view ngx-http-resilience dist-tags` shows `next: 2.0.0-rc.0` and `latest` still `1.1.0`.
- The package page on npmjs.com shows the provenance badge for `2.0.0-rc.0`.
