# Spec: Toolchain upgrade

The `toolchain-upgrade/` entry in the [parent spec](../spec.md): bring Angular, Nx, the test tools, Node and the CI actions up to date, and remove the Nx Cloud token committed in `nx.json`.

## Behaviour

- The workspace runs on Angular 22 and the Nx major that supports it. Lint, test and build pass for every project.
- CI checks the built package in an app on each of Angular 20, 21 and 22. That app uses every exported interceptor.
- The published package declares every package its bundle imports. Today the bundle imports `rxjs` and `uuid` and declares neither. After this work `rxjs` is a peer dependency and `uuid` is gone.
- CI and publishing run on Node 24, read from `.nvmrc`.

## Decisions

- The peer range is Angular `>=20.0.0`, released as 2.0.0. These are the majors Angular still supports, with 20 supported until 2026-11-28. Keeping `>=16.2.0` was rejected because it means building the library with Angular 16. Allowing `>=22.0.0` only was rejected because it drops two majors Angular still supports.
- The example apps `fns` and `services` stay. They are upgraded with the workspace, and their Cypress component tests run in CI. Removing them was rejected because the repo's homepage is their demo at https://ngx-http-resilience.vercel.app.
- Unit tests move from Jest to Vitest, Angular's default test runner since v21. The 22 test files make no Jest API calls, so only the setup changes. Keeping Jest was rejected because switching later would mean redoing the CI test setup.
- The upgrade goes through `nx migrate` one major at a time, with lint, test and build green after each one. Generating a fresh workspace was rejected because it loses the config history, and a failure would have no small step to point to.
- Nx Cloud is removed, and Nx uses its local cache. Keeping Nx Cloud with its token in a CI secret was rejected because a shared cache saves little in a repo with one maintainer.
- Publishing uses npm trusted publishing, which stores no token and adds provenance. npm revoked all classic tokens on 2025-12-09, so the `NPM_TOKEN` secret in `publish.yml` is assumed dead. A granular token was rejected because a write token lasts at most 90 days and would need rotating.
- `createContextPredicate` gets its ID from a counter inside the module, not from `uuid`. The ID only needs to be unique within the page. `crypto.randomUUID()` was rejected because browsers provide it only on HTTPS and localhost. Declaring `uuid` as a dependency was rejected because it adds a dependency to produce one ID.
- A failed Codecov upload no longer fails CI. Dropping Codecov was rejected because it would lose the coverage badge and history.

## Not doing

- No 1.x patch release for the `uuid` fix. Users on Angular 16 to 19 stay on 1.1.0. Publishing doesn't work until trusted publishing is set up, and a 1.x branch would double the release work.
- The README, CHANGELOG and release notes for 2.0.0 are left to `contributor-docs/`.
- `CLAUDE.md` gets only its `All targets` line here. The rest of the file, and having CI run that same command, are left to `agent-workflow/`.

## Open questions

- Does the Vercel deploy in `example.yml` still work? GitHub shows no workflow runs at all for this repo. ???
- Does the compatibility check only build its app on each Angular version, or does it also run a test against it? The plan for the CI PR answers this.

## Parts

- [planned] `plan-1-ngx-http-resilience-remove-nx-cloud.md` — none, merged as commit `ba98045` — ngx-http-resilience, remove the Nx Cloud token and runner from `nx.json`
- [planned] `plan-2-ngx-http-resilience-node-24-in-ci.md` — ngx-http-resilience, add `.nvmrc` (Node 24) and a setup-node step in `ci.yml`
- [planned] `plan-3-ngx-http-resilience-migrate-to-angular-22.md` — ngx-http-resilience, migrate the workspace and example apps to Angular 22 through `nx migrate`, one major per commit
- [planned] `plan-4-ngx-http-resilience-jest-to-vitest.md` — ngx-http-resilience, move unit tests from Jest to Vitest
- [planned] `plan-5-ngx-http-resilience-declare-dependencies-2-0-0.md` — ngx-http-resilience, replace `uuid`, declare `rxjs` as a peer, set the peer range to `>=20.0.0` and the version to 2.0.0
- [planned] `plan-6-ngx-http-resilience-ci-checks.md` — ngx-http-resilience, run CI with component tests, a Codecov upload that can't fail CI, and the Angular 20, 21 and 22 compatibility check
- [planned] `plan-7-ngx-http-resilience-npm-trusted-publishing.md` — ngx-http-resilience, publish through npm trusted publishing on Node 24
