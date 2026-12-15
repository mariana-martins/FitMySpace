import { CURRENT_STORY_WAS_SET } from 'storybook/internal/core-events';
import { create } from 'storybook/theming/create';
import { addons } from 'storybook/manager-api';

import tokens from '../src/components/design-system/tokens/tokens.docs.json';

/*
 * Storybook's own frame wears Nook UI: its logo heads the sidebar, and the frame takes its colours
 * from the semantic tokens (the manager page loads no tokens.css, so it reads the generated values).
 * The logo and the link are relative, so they resolve under the GitHub Pages sub-path too.
 */
function token(role: string): string {
  const name = `--ds-semantic-colour-${role}`;
  const found = tokens.find((entry) => entry.name === name);
  if (found === undefined) throw new Error(`Storybook theme: no token named ${name}`);
  return found.value;
}

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'Nook UI',
    brandImage: './nook-ui-logo.svg',
    brandUrl: './',
    brandTarget: '_self',
    colorPrimary: token('background-brand-base'),
    colorSecondary: token('background-brand-base'),
    appBg: token('background-brand-wash'),
    appContentBg: token('background-default-base'),
    appPreviewBg: token('background-default-base'),
    appBorderColor: token('border-disabled'),
    textColor: token('text-default-base'),
    textMutedColor: token('text-subtle-base'),
    barBg: token('background-default-base'),
    barTextColor: token('text-subtle-base'),
    barSelectedColor: token('text-brand-base'),
    barHoverColor: token('text-brand-hover'),
    inputBorder: token('border-default-base'),
  }),
});

/*
 * The Introduction, the Foundation pages and the Patterns overview are reading pages:
 * the addons panel (controls, actions, interactions) has nothing to inspect there, so it
 * starts hidden.
 * A story parameter cannot do this, because the manager applies story options before
 * the next story's parameters load, so the panel would not come back.
 * Here the panel is reopened on leaving only if this code hid it; a panel the reader
 * closed by hand stays closed. The flag lives in sessionStorage, like the panel state,
 * so a reload elsewhere still reopens it.
 */
const READING_PAGE_PREFIXES = [
  'design-system-introduction--',
  'design-system-foundation-',
  'design-system-patterns-overview--',
];
const HIDDEN_ON_READING_PAGE_KEY = 'nook-ui/panel-hidden-on-reading-page';

function isReadingPage(storyId: string | undefined): boolean {
  return READING_PAGE_PREFIXES.some((prefix) => storyId?.startsWith(prefix));
}

addons.register('nook-ui/reading-page-panel', (api) => {
  function syncPanelWithStory({ storyId }: { storyId?: string }) {
    const wasHiddenHere = sessionStorage.getItem(HIDDEN_ON_READING_PAGE_KEY) === 'true';

    if (isReadingPage(storyId) && api.getIsPanelShown()) {
      api.togglePanel(false);
      sessionStorage.setItem(HIDDEN_ON_READING_PAGE_KEY, 'true');
    } else if (!isReadingPage(storyId) && wasHiddenHere) {
      api.togglePanel(true);
      sessionStorage.removeItem(HIDDEN_ON_READING_PAGE_KEY);
    }
  }

  api.on(CURRENT_STORY_WAS_SET, syncPanelWithStory);
});
