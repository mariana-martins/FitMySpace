# 0015. Versions come from the commits; deprecate before removing

- **Status:** Accepted
- **Date:** 2026-12-16 (release-it since 2026-06-30; the deprecation rule and the release cadence
  since 2026-11-18)

## Context

The design system is a folder in this repository, used by one app, so nothing can pin one of its
versions. A version still matters: the changelog tells people and agents what changed, and a
removed prop or token has to be announced before it disappears. Hand-written versions and
changelogs fall behind, and a release after every pair of components would make the version
number climb fast without saying much.

## Decision

- `npm run release` (release-it, `.release-it.mjs`) is the only source of versions, tags and
  `CHANGELOG.md`. It reads the Conventional Commits that touch `src/components/design-system`
  only, lists `docs` commits under "Documentation", and records one adoption row per version in
  `docs/adoption.md`. Nothing is published to npm.
- A release happens at the end of a phase of work, not after each component, and only when
  Mariana asks for it. It goes through a release branch and a pull request, because `main` is
  protected.
- A breaking change (removed or renamed component, prop, value or token; a prop that becomes
  required; a changed default; a changed DOM or ARIA contract) carries a `BREAKING CHANGE:` footer
  and a migration note in the same pull request.
- Deprecate before removing: the old API keeps working for one minor version, marked
  `@deprecated` with what replaces it, and is removed in the next one.
- The design system stays a folder, not a package, until a second app uses it. Publishing it is a
  separate decision (ADR 0013).

## Consequences

- Commit scope and type matter: an app-only change never reaches the design system's changelog,
  and a `chore` never appears in it.
- Versions move slowly, and one version can hold a phase's worth of change.
- A removal takes two releases: `component.switch.track.gap` was deprecated in v0.11.0 and
  removed after it.
- The pull request template asks "Breaking?" in every pull request.
