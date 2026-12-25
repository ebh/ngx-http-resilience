# Plan: Component tests, a Codecov upload that can't fail CI, and the Angular 20–22 check

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 6.
PR: <GitHub URL, added once the PR exists>.

Builds after plan 5, so the built package declares everything it imports and allows Angular 20 and up. CI already runs on Node 24 from plan 2.

## Files that change

- `.github/workflows/ci.yml`:
  - The main job runs the Cypress component tests after the unit tests.
  - The Codecov upload no longer fails the job.
  - Every action moves to its latest major.
  - A new job checks the built package on Angular 20, 21 and 22.
- `.nxignore` — new. Keeps Nx from treating `tools/compat-app/` as a project.
- `tools/compat-app/package.json` — new. Names the app and marks it private. It lists no Angular versions, because CI installs them.
- `tools/compat-app/angular.json` — new. One app built with the `application` builder.
- `tools/compat-app/tsconfig.json` — new. Strict mode and strict templates. It doesn't extend `tsconfig.base.json`, so the library resolves from `node_modules`, not from source.
- `tools/compat-app/src/index.html` — new.
- `tools/compat-app/src/main.ts` — new. Bootstraps a one-line component and registers all four interceptors, set up the way the README shows.
  - The function ones are `createHttpRetryInterceptorFn` and `createHttpVisibilityInterceptorFn`.
  - The class ones are `HttpRetryInterceptorService` and `HttpVisibilityInterceptorService`.

## Order of work

1. Write the compat app. Build it locally against the workspace's Angular 22, with the library packed from `dist` and installed from the tarball.
2. Repeat step 1 with Angular 20 and 21 installed in the app, to check one source works on all three.
3. Add the compat job to `ci.yml`. It is a matrix over 20, 21 and 22 that runs after the main job. Each run:
   1. Downloads the built `dist` artifact.
   2. Packs it.
   3. Installs `@angular/core`, `@angular/common`, `@angular/compiler`, `@angular/platform-browser`, `@angular/build`, `@angular/cli` and `@angular/compiler-cli` at that major, plus the tarball.
   4. Runs a production build.
4. Add the component-test step and turn off `fail_ci_if_error` on the Codecov step.
5. Move each action in `ci.yml` to its latest major.
6. Push the branch and read the CI run.

## Decisions

- The compat check builds the app and runs no tests. This answers the spec's open question. A production build covers the ways the package fails across versions:
  - a missing dependency;
  - a peer range npm rejects;
  - types that don't match that Angular version;
  - Angular's linker failing to read the compiled library.
    Running a test in each version was rejected because it needs a test setup per Angular major. Interceptor behaviour is plain RxJS, and the unit tests already cover it.
- The compat app is committed with no lockfile, and CI installs the latest release of each major. That is what a user installing today gets. Pinning versions was rejected because the pins would need bumping, and they would hide a breaking patch release.
- The package is installed from an `npm pack` tarball of CI's own build, not linked from `dist`. A tarball goes through the same file filter and peer checks as a real install from npm.
- The compat job has its own matrix, runs after the main job, and doesn't stop the other versions when one fails. Each version reports on its own, so a failure names the version that broke.
- Only `ci.yml`'s actions are updated: `checkout`, `nx-set-shas`, `upload-artifact`, `download-artifact` and `codecov-action`. `publish.yml` is left to the trusted-publishing PR. `example.yml` is left alone while the Vercel deploy is an open question.

## Risks

- npm picks the TypeScript version for each Angular major through the `@angular/compiler-cli` peer range. If it picks one that Angular major can't use, pin TypeScript in that matrix entry only.
- Latest-of-major installs mean a new Angular patch can turn the check red with no change in this repo. This is intended, since users hit the same break. The failing matrix entry names the version.

## Proof

- The CI run on the PR passes, with all three compat entries green and the component tests run.
- Break it on purpose once, on a throwaway commit that is not merged: add an undeclared import to the library. All three compat entries fail on it, which shows the check catches the bug plan 5 fixed.
- A Codecov upload with a bad token shows as a warning, and the job stays green. Check this on the same throwaway commit.
