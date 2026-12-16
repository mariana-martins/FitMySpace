# 0020. The visual run uses one pinned renderer on every machine

- **Status:** Accepted
- **Date:** 2026-12-16

## Context

ADR 0007 draws the visual baselines on the CI's Linux runner. Runs that changed nothing on screen
(PR #62, a JSDoc change; PR #90, ADRs only) still failed: up to 36 stories, each a few hundred
pixels along the edges of the text, with the same runner image and the same Playwright version as a
passing run minutes earlier. Rerunning the job passed, once after two tries. The difference was
the machine: Skia, Chromium's renderer, picks its rasterising code by the CPU it finds, and GitHub
runners do not all have the same one.

A run that fails at random teaches people to rerun until it passes, which is how a real change
gets through.

## Decision

- Chromium starts with `--disable-skia-runtime-opts` in `playwright.visual.config.ts`, the switch
  Chromium's own layout tests use to keep Skia on its baseline code on any CPU.
- The CI job runs in Playwright's Docker image (`mcr.microsoft.com/playwright`), which pins
  Chromium, its system libraries and the fonts, instead of installing them on whatever the runner
  image holds.
- The image tag follows the installed `@playwright/test`; `e2e/visual/playwright-image.test.ts`
  fails when they differ.
- The job prints the runner's CPU, so a failure that touches only text edges can be traced.
- The screenshot tolerances stay as they are.

## Consequences

- The existing baselines still match: the first run in the container (an AMD EPYC 7763) passed all
  207 screenshots, so none was drawn again.
- Updating Playwright means updating the image tag in the same pull request; the Jest guard says
  so.
- A local run on macOS still differs from the baseline: trust CI (ADR 0007).
- If text-edge failures come back on a change that cannot touch the screen, the CPU line in the
  log is where to start.
