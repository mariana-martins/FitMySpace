import documentedTokens from './tokens.docs.json';

/* ---------------------------------------------------------------
 * Layer tests
 *
 * The semantic layers are listed from the page upwards, and each
 * must sit above the one before it: a sticky header under a
 * dialog's scrim, a select list or a tooltip above the dialog, a
 * toast above everything.
 * --------------------------------------------------------------- */

const layerTokens = documentedTokens.filter(
  (token) => token.path[0] === 'semantic' && token.path[1] === 'layer',
);

describe('Layer tokens — stacking order', () => {
  it('lists sticky, overlay, floating and toast, from the page upwards', () => {
    expect(layerTokens.map((token) => token.path[2])).toEqual([
      'sticky',
      'overlay',
      'floating',
      'toast',
    ]);
  });

  it('puts each layer above the one listed before it', () => {
    const heights = layerTokens.map((token) => Number(token.value));
    heights.slice(1).forEach((height, position) => {
      expect(height).toBeGreaterThan(heights[position]);
    });
  });
});
