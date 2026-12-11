/* ---------------------------------------------------------------
 * figmaDesign (Storybook docs helper)
 *
 * The `parameters.design` value that shows a node of the design-system
 * Figma file in the Design panel of `@storybook/addon-designs`. Not part
 * of the public design system API.
 * --------------------------------------------------------------- */

import type { Config } from '@storybook/addon-designs';

const FIGMA_FILE_URL =
  'https://www.figma.com/design/2vgKu1CEc6b79vwFHLYcFM/FitMySpace-Design-System';

/**
 * A Figma link for the node `nodeId`, written as Figma shows it in the file (`6:2543`). Node ids
 * change when a component is rebuilt in Figma, so a moved or redrawn node needs its id updated
 * here; code and Storybook stay the source of truth (`docs/adr/0001-code-is-the-source-of-truth.md`).
 */
export function figmaDesign(nodeId: string): Config {
  return { type: 'figma', url: `${FIGMA_FILE_URL}?node-id=${nodeId.replace(':', '-')}` };
}
