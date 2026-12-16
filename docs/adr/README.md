# Architecture Decision Records

Decisions that outlive a pull request. Each record says what was decided, why, and what follows.
A decision that changes gets a new record that supersedes the old one; the old one stays, marked
`Superseded by NNNN`.

| #                                                 | Decision                                                   | Status                                                         |
| ------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------- |
| [0001](0001-code-is-the-source-of-truth.md)       | Code and Storybook are the design system's source of truth | Accepted                                                       |
| [0002](0002-dm-sans-for-app-and-design-system.md) | DM Sans for the app and the design system                  | Accepted                                                       |
| [0003](0003-ref-as-prop-and-one-entry-point.md)   | `ref` as a prop and one entry point, before new components | Accepted                                                       |
| [0004](0004-breakpoint-tokens.md)                 | Breakpoint tokens checked against the CSS                  | Accepted                                                       |
| [0005](0005-combobox-by-hand.md)                  | `Combobox` written by hand on the ARIA pattern             | Accepted                                                       |
| [0006](0006-migration-order.md)                   | Migrate one component across the whole app at a time       | Accepted, deletion rule superseded by 0010 for smart organisms |
| [0007](0007-visual-regression-with-playwright.md) | Visual regression with Playwright                          | Accepted, renderer pinned by 0020                              |
| [0008](0008-e2e-before-migration.md)              | A small app E2E suite before the migration                 | Accepted                                                       |
| [0009](0009-csf-4-stories.md)                     | Stories in CSF 4, with the play context's `canvas`         | Accepted                                                       |
| [0010](0010-smart-organisms-stay.md)              | Smart organisms keep their folder once migrated            | Accepted, folder renamed by 0012                               |
| [0011](0011-css-modules-only.md)                  | Styling is CSS Modules in tokens; Tailwind is gone         | Accepted                                                       |
| [0012](0012-app-components-folder.md)             | The app's components live in `src/components/app/`         | Accepted                                                       |
| [0013](0013-nook-ui-name.md)                      | The design system is named Nook UI                         | Accepted                                                       |
| [0014](0014-three-token-tiers.md)                 | Three token tiers, and every value is a token              | Accepted                                                       |
| [0015](0015-versions-and-deprecation.md)          | Versions come from the commits; deprecate before removing  | Accepted                                                       |
| [0016](0016-components-on-radix.md)               | Interactive components are built on Radix                  | Accepted                                                       |
| [0017](0017-docs-readable-by-agents.md)           | One description per component, for people and agents       | Accepted                                                       |
| [0018](0018-icon-registry.md)                     | Every icon comes from one registry, named by a string      | Accepted                                                       |
| [0019](0019-patterns-are-stories.md)              | Patterns are documented recipes, not components            | Accepted                                                       |
| [0020](0020-pinned-visual-renderer.md)            | The visual run uses one pinned renderer on every machine   | Accepted                                                       |

New record: copy the shape of an existing one (Status, Context, Decision, Consequences) and add
it to the table.
