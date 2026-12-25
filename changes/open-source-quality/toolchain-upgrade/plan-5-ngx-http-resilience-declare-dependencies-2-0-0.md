# Plan: Replace `uuid`, declare `rxjs` as a peer, release as 2.0.0

Repo: ngx-http-resilience. Spec: `spec.md`, PR entry 5.
PR: <GitHub URL, added once the PR exists>.

Builds after plan 4. It comes before the CI PR so that the Angular 20, 21 and 22 check passes from the day it lands. Today an app that installs the package can't build, because the bundle imports `uuid` and nothing installs it.

## Files that change

- `packages/ngx-http-resilience/src/lib/retry/request-predicates/context.ts` — `createContextPredicate` takes its ID from a counter at module level instead of from `uuid`. The ID stays a string, so the `HttpContextToken` that holds the IDs keeps its type.
- `packages/ngx-http-resilience/package.json` — the `@angular/common` and `@angular/core` peers become `>=20.0.0`. `rxjs` is added as a peer at `^7.4.0`. The version becomes `2.0.0`.
- `packages/ngx-http-resilience/eslint.config.mjs` — turns on Nx's `@nx/dependency-checks` rule for the library's `package.json`.
- `package.json` — `uuid` and `@types/uuid` are removed.
- `package-lock.json` — regenerated.

## Order of work

1. Run the library's lint, test and build, and record the baseline.
2. Turn on `@nx/dependency-checks` and run lint. Expect it to fail on the missing `rxjs` and `uuid`. That shows the rule catches the bug this PR fixes.
3. Replace `uuid` with the counter in `context.ts`, then run the library's tests.
4. Update the library's `package.json`: peers, `rxjs` peer and version. Run lint again and expect it to pass.
5. Remove `uuid` and `@types/uuid` from the root `package.json` and reinstall.
6. Build the library, then search the built bundle in `dist/packages/ngx-http-resilience` for every package it imports. Check each one is a peer or dependency in the built `package.json`.
7. Run lint, test and build for every project.

## Decisions

- The `rxjs` peer range is `^7.4.0`. The library imports its operators from `rxjs` itself, which only RxJS 7.2 and later allow. 7.4 is also the lowest RxJS 7 that Angular 20 accepts. Allowing RxJS 6 was rejected because the library doesn't work with it.
- The library's lint turns on Nx's `@nx/dependency-checks` rule. It fails lint when the library imports a package its `package.json` doesn't declare. Relying on the CI compatibility check alone was rejected, because that only catches the mistake after a full build in CI, not in the editor.
- No new tests for the counter. The `context.spec.ts` cases where several context predicates mark the same request already fail if two predicates share an ID.

## Risks

- `@nx/dependency-checks` may flag packages the library declares on purpose, such as `tslib`. Any such package is listed in the rule's ignore option, with the PR description naming it, rather than turning the rule off.
- Two copies of the library in one app would each have their own counter, so their IDs could clash. They also each have their own `HttpContextToken`, so neither copy reads the other's IDs. This is safe as long as the token and the counter stay in the same module.

## Proof

- Lint fails with the rule on and the old `package.json`, and passes after the fix.
- The library's tests pass, including the multi-predicate cases in `context.spec.ts`.
- The built bundle imports only `@angular/common`, `@angular/core`, `rxjs` and `tslib`, and the built `package.json` declares each of them.
- `npm ls uuid` shows no `uuid` installed for the library's sake.
