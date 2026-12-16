import { readFileSync } from 'fs';
import path from 'path';

/* ---------------------------------------------------------------
 * Visual container tests
 *
 * The CI visual job runs in Playwright's Docker image, which ships
 * the browsers of one Playwright version. When a dependency update
 * moves @playwright/test and the image tag stays behind, the job
 * cannot find its browser. The tag must follow the installed version.
 * --------------------------------------------------------------- */

const CI_WORKFLOW = path.join(__dirname, '../../.github/workflows/ci.yml');
const IMAGE_TAG = /mcr\.microsoft\.com\/playwright:v(\d+\.\d+\.\d+)-/;

function readInstalledVersion(): string {
  const manifest = readFileSync(require.resolve('@playwright/test/package.json'), 'utf8');
  return (JSON.parse(manifest) as { version: string }).version;
}

describe('Visual container — Playwright image', () => {
  it('uses the image of the installed Playwright version', () => {
    const imageVersion = readFileSync(CI_WORKFLOW, 'utf8').match(IMAGE_TAG)?.[1];

    expect(imageVersion).toBe(readInstalledVersion());
  });
});
