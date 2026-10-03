# Intent: Open-source quality and AI-native workflow

## Problem

The project has been idle since its last commit on 2025-06-23. It is not in a state where an agent, or a new contributor, can make a change and know it is safe.

- The workspace tooling is three Angular majors behind. It runs Angular 16.2 and Nx 16.7. The latest Angular on npm is 22.2.1 (checked 2026-10-04).
- The README is unfinished. The Visibility section has an empty code block, and the Service column of the retry table says `TODO`.
- There is no CONTRIBUTING, CHANGELOG, SECURITY policy, issue template or Dependabot config.
- There is no `CLAUDE.md` and no SDLC docs. An agent starts every change knowing nothing about the repo.
- People depend on it. The [npm package](https://www.npmjs.com/package/ngx-http-resilience) had 6,236 downloads from 2026-09-02 to 2026-10-01.

The owner wants to move the project to the SDLC in the [AI-native SDLC playbook](https://academy.claude.com/courses/ai-native-sdlc-playbook) before adding more features.

## Outcome

- The workspace builds, lints and tests on the current Angular and Nx majors.
- CI proves the published library works on every Angular version its peer dependency range claims.
- The README shows a working example for every public interceptor, in both the function and the service form, with no `TODO` or empty sections.
- A contributor can find how to report a bug, how to contribute, how to report a security issue, and what changed in each release.
- Dependency updates are raised automatically, so the tooling stays current without the owner remembering to check.
- An agent can learn the repo from `CLAUDE.md` and prove a change with one command that runs the same checks as CI.
- Work follows the intent, spec, plan and build stages, with its docs committed under `changes/`, and hooks stop an agent committing before the owner has reviewed the change.

## Affected users and systems

- The repo `ebh/ngx-http-resilience`, including the library in `packages/ngx-http-resilience` and the example apps in `packages/example`.
- The npm package `ngx-http-resilience` and the people who use it.
- The GitHub Actions workflows `ci.yml`, `example.yml` and `publish.yml`.
- Codecov, which CI uploads coverage to.
- Claude Code agents working in the repo, and the owner who reviews their changes.

## Constraints

- No breaking change to the public API. Code that works with the current release keeps working.
- If the supported Angular range narrows, that ships as a new major version.
- The owner reviews every change before it is committed.

## Not doing

- New interceptors or new behaviour in existing ones. This work improves the project, not the library's features.
- Agents raising or reviewing PRs. That is a later stage of the move to the playbook's SDLC, once review before commit is working.

## Open questions

- Which Angular versions should the library support after the upgrade: keep `>=16.2.0`, or narrow the range?
- Do the example apps in `packages/example` stay, and if so are they upgraded too?
- Is Codecov still wanted, given CI fails if its upload fails?
- How is a release cut today through `publish.yml`, and where does a changelog entry fit into it?
