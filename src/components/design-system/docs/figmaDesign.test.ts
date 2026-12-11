import { figmaDesign } from './figmaDesign';

/* ===============================================================
 * FIGMA DESIGN
 * =============================================================== */

describe('figmaDesign — links', () => {
  it('links to the node of the design-system Figma file', () => {
    expect(figmaDesign('6:2543')).toEqual({
      type: 'figma',
      url: 'https://www.figma.com/design/2vgKu1CEc6b79vwFHLYcFM/FitMySpace-Design-System?node-id=6-2543',
    });
  });

  it('writes the node id with a hyphen, as Figma URLs do', () => {
    expect(figmaDesign('79:2554')).toMatchObject({
      url: expect.stringMatching(/node-id=79-2554$/),
    });
  });
});
