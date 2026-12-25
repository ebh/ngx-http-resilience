# Plan: Move unit tests from Jest to Vitest

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 4.
PR: <GitHub URL, added once the PR exists>.

Builds after plan 3, which leaves the workspace on Angular 22 and Nx 23, the example apps on the `application` builder, and ESLint on flat config.

## Files that change

- `package.json` — removes `jest`, `jest-preset-angular`, `ts-jest`, `@types/jest`, `jest-environment-jsdom`, `jest-environment-node`, `@nx/jest` and `eslint-plugin-jest`. Adds `vitest`, `@vitest/coverage-v8`, `jsdom` and `@vitest/eslint-plugin`.
- `package-lock.json` — regenerated.
- `nx.json` — the `test` target default stops listing `jest.preset.js` as an input. The Angular generator defaults switch `unitTestRunner` from `jest` to `vitest-angular`.
- `jest.config.ts` and `jest.preset.js` — deleted.
- `eslint.config.mjs` — the spec-file rules move from the Jest plugin to the Vitest plugin.
- For each of the four projects, at `packages/ngx-http-resilience/`, `packages/example/common/`, `packages/example/apps/fns/` and `packages/example/apps/services/`:
  - `project.json` — the `test` target uses the executor Nx generates for the `vitest-angular` option. Its `ci` configuration keeps coverage on, with the `lcov` reporter, and writes to the same `coverage/<project path>` folder.
  - `jest.config.ts` — deleted.
  - `src/test-setup.ts` — the `jest-preset-angular` import and the `ngJest` options are removed. The file is deleted if nothing is left in it.
  - `tsconfig.spec.json` — test types switch from Jest to Vitest's globals, the module setting switches from CommonJS to ES modules, and `jest.config.ts` leaves the include list.

## Order of work

1. Run every project's tests under Jest. Record the number of tests that pass and are skipped in each project, as the baseline.
2. Check that Angular's runner works for each kind of project here: an app, the publishable library built by `@nx/angular:package`, and `example-common`, which has no build target. Try it on one project of each kind before converting the rest. If any kind fails, switch the whole plan to the Analog plugin and tell the user before going on.
3. Convert the four projects one at a time. After each one, run its tests and compare with the baseline.
4. Swap the ESLint plugin, then run lint.
5. Remove the Jest packages and configs. Search the repo for `jest` outside `node_modules` and expect only `@testing-library/jest-dom`.
6. Run lint, test, `test:ci` and build for every project.

## Decisions

- Tests run through Angular's own runner, `@angular/build:unit-test`, the way Nx sets it up for its `vitest-angular` option. The Analog plugin was rejected because it is third-party, and the spec chose Vitest as Angular's default.
- If Angular's runner fails for any one kind of project, every project falls back to the Analog plugin. A mix of the two runners was rejected because it means two test setups to keep in step.
- `@testing-library/jest-dom` and `@testing-library/angular` stay. Both work with Vitest, and `jest-dom` has a Vitest entry point. The skipped app specs use its `toBeVisible`.
- `eslint-plugin-jest` is replaced by `@vitest/eslint-plugin`, using its recommended rules, with `expect-expect` still off as today.

## Risks

- The specs call `describe`, `it` and `expect` without importing them. If Angular's runner doesn't turn on Vitest's globals, every spec fails to compile. Step 2 shows this on the first project. The fix is turning on globals in the runner's config, not editing the specs.
- Today the setup files make Angular throw on unknown elements and properties in tests. Angular's runner sets up the test environment itself, so the hook for these options may differ. How to set them is `???`. If the runner has no hook, the PR says so, and the options are dropped.
- Tests could silently stop running, for example through a wrong include pattern. Steps 1 and 3 compare pass and skip counts per project with the Jest baseline.

## Proof

- All 22 spec files run under Vitest, with the same pass and skip counts as the Jest baseline. No spec file changes.
- `npm run test:ci` writes an `lcov.info` file for each project under `coverage/`, where the Codecov upload in `ci.yml` looks for it.
- Lint and build pass for every project.
- No Jest package is left in `package-lock.json`, apart from what `@testing-library/jest-dom` needs.
