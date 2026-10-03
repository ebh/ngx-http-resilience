# Spec: Open-source quality and AI-native workflow

How the work in [intent.md](intent.md) is split up, and the rules that hold across all of its parts.

## Behaviour

- Lint, test and build pass on `main` after every change lands. They passed for all 4 Nx projects on 2026-10-04, before this work started.
- CI runs the same check command an agent runs locally. A change that passes locally fails CI only because of the CI environment, never because CI checks something different.

## Decisions

- Three parts, built in the order listed under Parts, with the upgrade first. The option not taken was three separate pieces of work. It was rejected because the CI and test setup would be built on Angular 16 and then rebuilt after the upgrade.

## Not doing

- Nothing beyond what `intent.md` already leaves out. Each part says what it leaves to the others.

## Open questions

Each question from `intent.md` is answered in the part that owns it.

- Which Angular versions the library supports after the upgrade. `toolchain-upgrade/` answers this.
- Whether the example apps in `packages/example` stay, and their Vercel deploy in `example.yml` with them. `toolchain-upgrade/` answers this.
- Whether Codecov stays, given CI fails when its upload fails. `toolchain-upgrade/` answers this.
- How a release is cut through `publish.yml`, and where a changelog entry fits. `contributor-docs/` answers this.

## Parts

- `toolchain-upgrade/` — bring Angular, Nx, the test tools, Node and the CI actions up to date, and remove the Nx Cloud token committed in `nx.json`
- `contributor-docs/` — finish the README and add CONTRIBUTING, CHANGELOG, SECURITY, issue templates and Dependabot
- `agent-workflow/` — add `CLAUDE.md`, one command that runs the CI checks, and a hook that stops an agent committing before review
