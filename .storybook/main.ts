import { defineMain } from '@storybook/nextjs-vite/node';

/*
 * `storybook build` makes the static site published on GitHub Pages. It has
 * no dev server, so the panels that depend on one would look broken there:
 * the Vitest test runner, the MCP server and the onboarding checklist.
 * `storybook dev` and `vitest` keep them.
 */
const isStaticBuild = process.argv.includes('build');

const devServerAddons = ['@storybook/addon-vitest', '@storybook/addon-mcp'];
export default defineMain({
  stories: [
    '../src/components/design-system/**/*.mdx',
    '../src/components/design-system/**/*.stories.@(js|jsx|mjs|ts|tsx)',
  ],
  addons: [
    ...(isStaticBuild ? [] : devServerAddons),
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
    '@storybook/addon-designs',
    'storybook-addon-pseudo-states',
  ],
  framework: {
    name: '@storybook/nextjs-vite',
    // Keeps the app's public/ folder out of Storybook (see vite.config.mts beside this file).
    options: { builder: { viteConfigPath: '.storybook/vite.config.mts' } },
  },
  // Nook UI's mark is the tab icon (Storybook links it by the name favicon.svg), its logo heads the
  // sidebar (manager.ts) and the mark heads the Introduction.
  // llms.txt (llmstxt.org) describes the design system to LLMs at the site root; it is generated
  // by `npm run manifest:build` and CI fails when it drifts from the sources.
  staticDirs: [
    { from: './brand/nook-ui-mark.svg', to: '/favicon.svg' },
    { from: './brand/nook-ui-mark.svg', to: '/nook-ui-mark.svg' },
    { from: './brand/nook-ui-logo.svg', to: '/nook-ui-logo.svg' },
    { from: '../llms.txt', to: '/llms.txt' },
  ],
  core: {
    disableWhatsNewNotifications: isStaticBuild,
    // project.json lists the project's dependencies for Storybook's own tooling; visitors don't need it.
    disableProjectJson: isStaticBuild,
  },
  features: {
    sidebarOnboardingChecklist: !isStaticBuild,
    menuOnboardingChecklist: !isStaticBuild,
  },
  storySorts: [
    {
      order: [
        'Design System',
        [
          'Introduction',
          'Foundation',
          [
            'Colour',
            'Typography',
            'Spacing',
            'Size',
            'Aspect Ratio',
            'Radii',
            'Border Width',
            'Shadow',
            'Layer',
            'Focus',
            'Motion',
            'Token Reference',
          ],
          'Components',
          [
            'Actions',
            'Forms',
            'Navigation',
            'Display',
            'Feedback',
            'Overlays',
            'Typography',
            'Utilities',
          ],
          'Patterns',
          [
            'Overview',
            'Page Sections',
            [
              'Site Header',
              'Main Navigation',
              'Footer',
              'Product Page Header',
              'Product Details',
              'Product Card',
              'Store Offers',
              'Fit Check',
              'Filter Bar',
              'Paginated Results',
              'Icon Toolbar',
            ],
            'Tasks',
            [
              'Form Validation',
              'Dialog Form',
              'Delete Confirmation',
              'Remove with Undo',
              'Preferences',
              'Product Search',
              'Results States',
            ],
            'Pages',
            ['Page Layout', 'Search Results Page', 'Page Errors'],
            'Guides',
            ['Choosing Feedback'],
          ],
          'Contributing & Accessibility',
          'Changelog',
        ],
      ],
    },
  ],
});
