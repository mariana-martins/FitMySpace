/*
 * The colours of the share image (opengraph-image.tsx). An image cannot read CSS variables, so
 * each is written out as hex beside the semantic token it copies, and
 * src/__tests__/app/share-image-colours.test.ts fails when a token moves and the copy does not.
 */
export const SHARE_IMAGE_COLOURS = {
  canvas: { hex: '#f4f8f5', token: '--ds-semantic-colour-background-brand-wash' },
  name: { hex: '#1c1917', token: '--ds-semantic-colour-text-default-base' },
  tagline: { hex: '#44403c', token: '--ds-semantic-colour-text-subtle-base' },
  // The colour of the mark.
  rule: { hex: '#335f3f', token: '--ds-semantic-colour-background-brand-base' },
} as const;
