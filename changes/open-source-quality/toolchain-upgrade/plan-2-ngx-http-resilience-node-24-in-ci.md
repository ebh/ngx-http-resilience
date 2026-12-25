# Plan: Run CI on Node 24, read from `.nvmrc`

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 2.
PR: <GitHub URL, added once the PR exists>.

CI has no setup-node step today, so it runs on whatever Node the GitHub runner ships with. Angular 22 needs Node ^22.22.3 or ^24.15, so the migration in plan 3 needs a known Node in CI before it starts.

## Files that change

- `.nvmrc` — new. Holds `24`.
- `.github/workflows/ci.yml` — a setup-node step after checkout reads the Node version from `.nvmrc` and caches npm's download folder.

## Order of work

1. Install Node 24 locally with nvm.
2. Add `.nvmrc`, then run `nvm use` so the shell picks it up.
3. Run lint, test and build for every project on Node 24, with a fresh `npm ci`. Compare with a run on Node 22 to separate Node 24 failures from ones that were already there.
4. Add the setup-node step to `ci.yml`.
5. Push the branch and check the CI run's setup-node log shows Node 24.

## Decisions

- `.nvmrc` holds the major only, `24`, so CI takes a current Node 24 release without a bump here. `setup-node` prefers a 24.x already on the runner, which can be slightly behind the newest. Pinning an exact version was rejected because it needs a bump for every security release, and Angular 22's floor of 24.15 is met by any current 24.
- Only `ci.yml` changes. `publish.yml` moves to Node 24 in the trusted-publishing PR, which rewrites that file anyway. `example.yml` is left alone because the Vercel deploy is still an open question in the spec.
- setup-node also caches npm's download folder, keyed on `package-lock.json`. It is one extra line, and it makes every `npm ci` faster.

## Risks

- Angular 16, Nx 16.7 and Jest 29 predate Node 24, and Angular 16 only lists Node 16 and 18 as supported. Step 3 finds this out before CI does. Angular's CLI only warns about an unsupported Node, so a warning alone is fine. If anything fails, stop and bring it back to the user, since this PR would then have to wait for the migration's Angular 17 step.

## Proof

- Lint, test and build pass locally on Node 24, matching the Node 22 run.
- The CI run on the PR passes, and its setup-node log shows Node 24.
