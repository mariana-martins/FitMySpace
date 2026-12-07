import type { MetadataRoute } from 'next';

/**
 * What a phone shows when someone adds FitMySpace to the home screen: the name and the mark.
 * `display: 'browser'` keeps it a website, not an installed app. The icons are drawn from
 * src/app/icon.svg by `npm run brand:icons`; a manifest cannot read a CSS variable, so the
 * background is written out (the page canvas, white).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'FitMySpace',
    short_name: 'FitMySpace',
    description: 'Discover the perfect home organization products across multiple stores.',
    start_url: '/',
    display: 'browser',
    background_color: '#ffffff',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      {
        src: '/icons/icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };
}
