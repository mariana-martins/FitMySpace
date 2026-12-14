# 0012. The app's components live in `src/components/app/`

- **Status:** Accepted
- **Date:** 2026-12-14
- **Amends:** [0010](0010-smart-organisms-stay.md), which named the folder `organisms/`

## Context

The app was first laid out in Atomic Design folders: `atoms/`, `molecules/`, `organisms/` and
`templates/`. The migration to the design system emptied and deleted the first, second and fourth;
[ADR 0010](0010-smart-organisms-stay.md) kept `organisms/` for the smart components, the ones
that hold URL or query state or read the app's data and routes. With the other tiers gone, the
name described a structure the project no longer follows: there are no atoms or molecules for the
organisms to be made of, only design-system components, and every component the app owns sits in
that one folder.

## Decision

- `src/components/organisms/` is renamed `src/components/app/`, and its tests
  `src/__tests__/components/app/`. The app imports them from `@/components/app/<Name>`.
- The project no longer uses Atomic Design to name its folders. `src/components/` holds two
  folders: `design-system/` (presentational, no app state) and `app/` (the app's smart components,
  made of design-system ones).
- ADR 0010 stands: a smart component is not deleted when the design system owns its look; it stays
  in `src/components/app/`.

## Consequences

- Docs that describe the current layout say `src/components/app/`. Dated records (the migration
  plan's "Done" entries, the inspection reports, earlier ADRs) keep `organisms/`, the name of the
  folder at the time.
- `npm run adoption` is unchanged: it never counted `organisms/` as a legacy tier, and it does not
  count `app/` either.
