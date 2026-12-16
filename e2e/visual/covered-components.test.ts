import { existsSync, readdirSync, readFileSync } from 'fs';
import path from 'path';

import { OPEN_BEFORE_SCREENSHOT, VISUAL_COMPONENT_NAMES } from './covered-components';

/* ---------------------------------------------------------------
 * Visual coverage tests
 *
 * The visual run screenshots only the components listed in
 * `covered-components.ts`, so a new component left off the list
 * would never be screenshotted and nothing would say so. Every
 * Storybook page of every component folder in `ui/` (a folder with
 * an `index.tsx` barrel) must be on the list.
 * --------------------------------------------------------------- */

const UI_ROOT = path.join(__dirname, '../../src/components/design-system/ui');
const STORY_TITLE = /title: 'Design System\/Components\/[^']+'/;

function listComponentFolders(): string[] {
  return readdirSync(UI_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((folder) => existsSync(path.join(UI_ROOT, folder, 'index.tsx')));
}

/** The last part of each page title in a folder: `Typography` has Heading, Text, Caption and Label. */
function listPageNames(folder: string): string[] {
  return readdirSync(path.join(UI_ROOT, folder))
    .filter((file) => file.endsWith('.stories.tsx'))
    .map((file) => readFileSync(path.join(UI_ROOT, folder, file), 'utf8').match(STORY_TITLE))
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => match[0].slice(0, -1).split('/').pop() ?? '');
}

const PAGE_NAMES = listComponentFolders().flatMap(listPageNames);

/* ===============================================================
 * COVERAGE
 * =============================================================== */

describe('Visual coverage — components', () => {
  it('finds the Storybook pages of the component folders', () => {
    expect(PAGE_NAMES).toEqual(expect.arrayContaining(['Button', 'Heading', 'Tooltip']));
  });

  it('lists every component page', () => {
    const missingPages = PAGE_NAMES.filter((name) => !VISUAL_COMPONENT_NAMES.includes(name));
    expect(missingPages).toEqual([]);
  });

  it('lists each page once', () => {
    expect(new Set(VISUAL_COMPONENT_NAMES).size).toBe(VISUAL_COMPONENT_NAMES.length);
  });
});

describe('Visual coverage — overlays', () => {
  it('opens only components on the list', () => {
    const unlisted = Object.keys(OPEN_BEFORE_SCREENSHOT).filter(
      (name) => !VISUAL_COMPONENT_NAMES.includes(name),
    );
    expect(unlisted).toEqual([]);
  });
});
