import { SHARE_IMAGE_COLOURS } from '@/app/share-image-colours';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/*
 * The share image copies its colours as hex, because an image cannot read CSS variables. This
 * resolves each token it names through tokens.css, so a palette change that the copy misses fails
 * here instead of leaving the share image a shade behind the site.
 */

const TOKENS_CSS = readFileSync(
  join(process.cwd(), 'src/components/design-system/tokens/tokens.css'),
  'utf8',
);

function declaredValue(tokenName: string): string {
  const escapedName = tokenName.replace(/[-]/g, '\\-');
  const match = new RegExp(`^\\s*${escapedName}:\\s*([^;]+);`, 'm').exec(TOKENS_CSS);
  if (!match) throw new Error(`${tokenName} is not declared in tokens.css`);
  return match[1].trim();
}

/** Follows `var(--…)` references until a literal value. */
function resolveToken(tokenName: string): string {
  const value = declaredValue(tokenName);
  const reference = /^var\((--[a-z0-9-]+)\)$/.exec(value);
  return reference ? resolveToken(reference[1]) : value;
}

describe('Share image colours — tokens', () => {
  it.each(Object.entries(SHARE_IMAGE_COLOURS))('%s matches its token', (_name, colour) => {
    expect(resolveToken(colour.token).toLowerCase()).toBe(colour.hex);
  });
});
