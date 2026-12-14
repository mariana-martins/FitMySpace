import { SHARE_IMAGE_COLOURS } from './share-image-colours';
import { readFile } from 'node:fs/promises';
import { ImageResponse } from 'next/og';
import { join } from 'node:path';

/*
 * The picture a chat or a social network shows beside a shared link to any page: the mark, the
 * name and what the site does, on the brand's palest green. Built once, at build time.
 * An image cannot read CSS variables, so the colours are written out in share-image-colours.ts.
 */

const NAME = 'Fit My Space';
const TAGLINE = 'Discover the perfect home organization products across multiple stores.';

export const alt = `${NAME}. ${TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/**
 * DM Sans, the site's font (docs/adr/0002), only for the letters drawn here. next/font fetches it
 * from Google Fonts at build time as well; the image renderer needs the file itself, as TrueType.
 */
async function loadDmSans(weight: 400 | 600, text: string): Promise<ArrayBuffer> {
  const query = `family=DM+Sans:wght@${weight}&text=${encodeURIComponent(text)}`;
  const stylesheet = await (await fetch(`https://fonts.googleapis.com/css2?${query}`)).text();
  const fontUrl = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(stylesheet)?.[1];
  if (!fontUrl) throw new Error(`Google Fonts sent no TrueType file for DM Sans ${weight}`);
  return (await fetch(fontUrl)).arrayBuffer();
}

export default async function OpenGraphImage() {
  const [mark, nameFont, taglineFont] = await Promise.all([
    readFile(join(process.cwd(), 'src/app/icon.svg'), 'base64'),
    loadDmSans(600, NAME),
    loadDmSans(400, TAGLINE),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '0 96px',
        backgroundColor: SHARE_IMAGE_COLOURS.canvas.hex,
        borderBottom: `16px solid ${SHARE_IMAGE_COLOURS.rule.hex}`,
        fontFamily: 'DM Sans',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <img src={`data:image/svg+xml;base64,${mark}`} alt="" width={160} height={160} />
        <div
          style={{
            fontSize: 96,
            fontWeight: 600,
            color: SHARE_IMAGE_COLOURS.name.hex,
            letterSpacing: -2,
          }}
        >
          {NAME}
        </div>
      </div>
      <div
        style={{
          marginTop: 48,
          maxWidth: 880,
          fontSize: 44,
          fontWeight: 400,
          lineHeight: 1.3,
          color: SHARE_IMAGE_COLOURS.tagline.hex,
        }}
      >
        {TAGLINE}
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'DM Sans', data: nameFont, weight: 600, style: 'normal' },
        { name: 'DM Sans', data: taglineFont, weight: 400, style: 'normal' },
      ],
    },
  );
}
