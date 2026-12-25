# Plan: Migrate the workspace and example apps to Angular 22

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 3.
PR: <GitHub URL, added once the PR exists>.

Builds after PR 1 (Nx Cloud removal), PR 2 (Node 24 in CI) and the PR that repairs the Cypress component tests, which failed at the baseline. Starts from Nx 16.7 and Angular 16.2.

## Files that change

- `package.json` — Nx, Angular, TypeScript, ESLint, Jest, Cypress and third-party packages move to versions that work with Angular 22.
- `package-lock.json` — regenerated at each step.
- `nx.json` — Nx's own migrations rewrite it: target defaults, named inputs and the plugin list.
- `.gitignore` — Nx adds its `.nx` cache and workspace-data folders.
- `tsconfig.base.json` — compiler options the Angular and TypeScript migrations change.
- `project.json` in the root and in each project — executor renames such as `@nx/linter:eslint` to `@nx/eslint:eslint`, and `browserTarget` to `buildTarget`.
  - `project.json`
  - `packages/ngx-http-resilience/project.json`
  - `packages/example/common/project.json`
  - `packages/example/apps/fns/project.json`
  - `packages/example/apps/services/project.json`
- ESLint config — every `.eslintrc.json` is replaced by an `eslint.config.mjs` in the same folder, and `.eslintignore` is folded into the root one and deleted.
  - `.eslintrc.json`, `.eslintignore`, `eslint.config.mjs`
  - `packages/ngx-http-resilience/.eslintrc.json`, `packages/ngx-http-resilience/eslint.config.mjs`
  - `packages/example/common/.eslintrc.json`, `packages/example/common/eslint.config.mjs`
  - `packages/example/apps/fns/.eslintrc.json`, `packages/example/apps/fns/eslint.config.mjs`
  - `packages/example/apps/services/.eslintrc.json`, `packages/example/apps/services/eslint.config.mjs`
- Jest config — the preset and setup files Nx's Jest migrations update.
  - `jest.config.ts`, `jest.preset.js`
  - `packages/*/jest.config.ts` and `packages/example/*/jest.config.ts` and `packages/example/apps/*/jest.config.ts`
  - `packages/ngx-http-resilience/src/test-setup.ts`, `packages/example/common/src/test-setup.ts`, `packages/example/apps/fns/src/test-setup.ts`, `packages/example/apps/services/src/test-setup.ts`
- Project tsconfigs — `tsconfig*.json` under `packages/ngx-http-resilience/`, `packages/example/common/` (including `cypress/tsconfig.json`) and each app folder.
- `packages/example/common/cypress.config.ts` and `packages/example/common/cypress/support/component.ts` — Cypress's own config changes.
- Source files that Angular's required migrations rewrite: `.ts` and `.html` files under `packages/ngx-http-resilience/src/` and `packages/example/**/src/`. The best-known one is Angular 19 removing `standalone: true` from every component. The build fills in the exact list.
- `migrations.json` — created by each `nx migrate` and deleted before each commit.

## Order of work

1. Run lint, test, build and component-test for every project, and record the result as the baseline.
2. Do one commit per Nx major, in this order. Within each step: run `nx migrate` to the latest minor of that major, install, run `nx migrate --run-migrations`, delete `migrations.json`, fix what breaks, then run lint, test, build and component-test. Commit only when all four pass.
   1. Nx 17, which brings Angular 17.
   2. Nx 18, with Angular staying on 17.
   3. Nx 19, which brings Angular 18.
   4. Nx 20, which brings Angular 19.
   5. Nx 21, which brings Angular 20.
   6. Nx 22, which brings Angular 21.
   7. Nx 23, at least 23.1, which brings Angular 22.
   8. Nx 24, with Angular staying on 22.
3. Move ESLint to flat config in its own commit, at the first step that needs ESLint 9. Use Nx's `@nx/eslint:convert-to-flat-config` generator, and swap `eslint-plugin-rxjs` for `eslint-plugin-rxjs-x` in the same commit.
4. Check that the Cypress component tests run with the example apps on the `application` builder. Try it on a scratch copy of one app's build target first.
5. If they do, move both example apps to the `application` builder in its own commit, using Nx's `convert-to-application-executor`. If they don't, keep the `browser` builder and tell the user, since plan 4 then falls back to the Analog plugin.
6. Serve both example apps and click through them by hand once, after the last step.

## Decisions

- One commit per Nx major, eight in all. Angular moves in the Nx steps that bring it. One commit per Angular major was rejected, because Nx advises against skipping its own majors, and Nx 18 brings no Angular change.
- Only the migrations Nx and Angular run by default are applied. Optional ones are declined, such as the control-flow syntax, signal inputs and `inject()` migrations. They change code style, not compatibility, and would bloat the diff.
- `eslint-plugin-rxjs` is replaced with `eslint-plugin-rxjs-x`, a maintained fork with the same rule names. The original has had no release for years and doesn't load under ESLint 9 or typescript-eslint 8. Dropping the RxJS rules was rejected because the library is built on RxJS.
- The example apps move to the `application` builder as the migration's last step, if the Cypress component tests run on it. Angular's own Vitest runner, which plan 4 uses, only works with that builder. Keeping the webpack `browser` builder was rejected for that reason. It stays only as the fallback when Cypress fails on the new builder.
- When a third-party package blocks an install on a peer version, bump that package to a release that supports the new Angular, in the same step. Examples are `@testing-library/angular` and `@ngneat/until-destroy`. Installing with `--legacy-peer-deps` was rejected because it hides real incompatibilities.
- Jest stays for this PR, on `jest-preset-angular` 16.2 or later, which supports Angular 22. The Vitest move is the next PR.

## Risks

- A step breaks something the migrations don't fix, such as TypeScript 6 type errors in the library under Angular 22. The step stays open until lint, test, build and component-test pass. Each commit is a known-good point to go back to.
- Moving to the `application` builder changes the build output to a `browser` subfolder, which may break the Vercel deploy. The PR description says so, since the Vercel deploy is already an open question in the spec.
- The diff is large and mostly generated. Each commit holds one Nx major, so a reviewer can read it commit by commit. Hand-made fixes go in the same commit as their step, and the PR description lists them.

## Proof

- Lint, test, build and component-test pass for every project after each of the eight commits, the ESLint commit and the builder commit.
- `npm ls @angular/core nx typescript` shows Angular 22, Nx 24 and TypeScript 6.
- The built library in `dist/packages/ngx-http-resilience` still exports the same symbols from its entry point. Check this by comparing its `index.d.ts` with the baseline build.
- Checked by hand: both example apps serve, and their resilience demos (retry, circuit breaker, logging) behave as they did on Angular 16.
