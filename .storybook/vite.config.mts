import { defineConfig } from 'vite';

/*
 * Storybook's own Vite settings, loaded through `viteConfigPath` in main.ts. The app's public/
 * folder (the README screenshot, the MSW worker, the app icons) belongs to the app and no story
 * reads it, so Storybook neither serves it nor copies it into the published site. Storybook's
 * Vite builder reads `publicDir` from this file only: set in `viteFinal`, it does not stop the copy.
 */
export default defineConfig({ publicDir: false });
