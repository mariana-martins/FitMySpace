import { basename, dirname, resolve } from 'path';
import StyleDictionary from 'style-dictionary';
import { existsSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';

/* ---------------------------------------------------------------
 * Style Dictionary build
 *
 *   node sd.config.mjs          writes tokens.css, tokens.docs.json and
 *                               the Token Reference page
 *   node sd.config.mjs --check  fails if any of them is out of date
 *                               with the JSON (writes nothing)
 *
 * tokens.css is what components use. tokens.docs.json feeds the
 * Storybook Foundation pages, so they never keep a hand-written list.
 * The Token Reference page spells every semantic token out in plain
 * MDX, because the Storybook MCP prints an MDX page's source: it is
 * how an agent learns the token names.
 *
 * The `shorthand` token of each text style is generated here, not
 * written in the JSON: it can never drift from the parts it is built from.
 * --------------------------------------------------------------- */

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const CSS_OUTPUT_FILE = 'tokens.css';
const DOCS_OUTPUT_FILE = 'tokens.docs.json';
const REFERENCE_OUTPUT_FILE = '../foundations/token-reference/TokenReference.mdx';
const isCheck = process.argv.includes('--check');

/** The text style parts the CSS `font` shorthand can carry. Letter spacing is not one of them. */
const SHORTHAND_PARTS = ['fontWeight', 'fontSize', 'lineHeight', 'fontFamily'];

function isTextStyle(group) {
  return SHORTHAND_PARTS.every((part) => part in group);
}

/**
 * Adds `semantic.typography.<role>.<size>.shorthand` to every text style:
 * a `font` value made of references to the style's own tokens, e.g.
 * `font: var(--ds-semantic-typography-heading-lg-shorthand)`.
 */
function addTypographyShorthands(tokenTree) {
  const textRoles = tokenTree.semantic?.typography ?? {};
  for (const [role, textStyles] of Object.entries(textRoles)) {
    for (const [size, textStyle] of Object.entries(textStyles)) {
      if (!isTextStyle(textStyle)) continue;
      const referenceTo = (part) => `{semantic.typography.${role}.${size}.${part}}`;
      textStyle.shorthand = {
        value: `${referenceTo('fontWeight')} ${referenceTo('fontSize')}/${referenceTo('lineHeight')} ${referenceTo('fontFamily')}`,
        comment: 'The CSS font shorthand. It cannot carry letter spacing: set letter-spacing too.',
      };
    }
  }
  return tokenTree;
}

/**
 * One entry per token: the CSS variable, its path in the JSON, the
 * resolved value and its comment. The alias chain is left out on
 * purpose: the docs should not lead consumers from a semantic token
 * to the tier-1 value behind it.
 */
function formatDocs({ dictionary }) {
  const documentedTokens = dictionary.allTokens.map((token) => ({
    name: `--${token.name}`,
    path: token.path,
    value: token.value,
    comment: token.comment ?? null,
  }));
  // One token per line keeps the file short and its diffs readable.
  const lines = documentedTokens.map((documentedToken) => `  ${JSON.stringify(documentedToken)}`);
  return `[\n${lines.join(',\n')}\n]\n`;
}

/** Token Reference sections, in the order of the Foundation pages; breakpoints have no page. */
const REFERENCE_CATEGORIES = [
  ['colour', 'Colour'],
  ['typography', 'Typography'],
  ['spacing', 'Spacing'],
  ['size', 'Size'],
  ['aspect-ratio', 'Aspect Ratio'],
  ['radii', 'Radii'],
  ['border-width', 'Border Width'],
  ['shadow', 'Shadow'],
  ['layer', 'Layer'],
  ['focus', 'Focus'],
  ['motion', 'Motion'],
  ['breakpoint', 'Breakpoint'],
];

const REFERENCE_NOTES = {
  breakpoint:
    'A media query cannot read `var()`: write the width out in range syntax, `@media (width < 640px)`, with the token name in a comment.',
  layer:
    'Only on the root of what Radix renders in a portal, or for `sticky` on the sticky band of the page frame.',
};

/** Keeps MDX from reading a comment as JSX or an expression. */
function escapeMdx(text) {
  return text.replaceAll('{', '\\{').replaceAll('}', '\\}').replaceAll('<', '&lt;');
}

function formatReferenceToken(token) {
  const line = `- \`--${token.name}\`: \`${token.value}\``;
  return token.comment ? `${line}. ${escapeMdx(token.comment)}` : line;
}

/**
 * The Token Reference page: every semantic token with its value and comment, grouped by
 * category and then by the group under it (spacing > inset). Semantic tokens only: tier 1 is
 * never used outside tokens/, and a tier-3 token belongs to its component.
 */
function formatReference({ dictionary }) {
  const semanticTokens = dictionary.allTokens.filter((token) => token.path[0] === 'semantic');
  const sections = REFERENCE_CATEGORIES.map(([category, heading]) => {
    const groups = new Map();
    for (const token of semanticTokens.filter((candidate) => candidate.path[1] === category)) {
      const group = token.path[2];
      groups.set(group, [...(groups.get(group) ?? []), token]);
    }
    // A category of one-token groups (layer, breakpoint) reads better as one list.
    const isFlat = [...groups.values()].every((tokens) => tokens.length === 1);
    const body = isFlat
      ? [[...groups.values()].flat().map(formatReferenceToken).join('\n')]
      : [...groups].map(
          ([group, tokens]) => `### ${group}\n\n${tokens.map(formatReferenceToken).join('\n')}`,
        );
    const note = REFERENCE_NOTES[category] ? [REFERENCE_NOTES[category]] : [];
    return [`## ${heading}`, ...note, ...body].join('\n\n');
  });
  return `{/* Generated by \`npm run tokens:build\` from the token JSON. Do not edit it by hand: \`npm run tokens:check\` fails when it is out of date. */}

import { Meta } from '@storybook/addon-docs/blocks';

<Meta title="Design System/Foundation/Token Reference" />

# Token Reference

Every semantic token, with its value. Semantic tokens are the ones app code and stories read: in
a CSS Module, write \`var(--ds-semantic-spacing-gap-md)\`, never the value itself. Use only names
from this page. A name that is not here does not exist, and Stylelint rejects it.

- **Never tier 1:** \`--ds-colour-*\`, \`--ds-radii-*\`, \`--ds-font-*\` and the other names without
  \`semantic\` or \`component\` hold raw values. Only the Foundation pages that explain them name them.
- **Tier 3 belongs to its component:** a \`--ds-component-*\` token is read by the component it is
  named after, never by app code.
- **What each group is for** is on its Foundation page (Colour, Typography, Spacing…). In
  typography, set \`font\` to the \`shorthand\` token and add its \`letter-spacing\`.

${sections.join('\n\n')}
`;
}

const sd = new StyleDictionary({
  // In check mode Style Dictionary would still log "✔︎ tokens.css", as if it had written the file.
  log: { verbosity: isCheck ? 'silent' : 'default' },
  hooks: {
    formats: { 'json/docs': formatDocs, 'mdx/reference': formatReference },
    preprocessors: { 'typography/shorthand': addTypographyShorthands },
  },
  preprocessors: ['typography/shorthand'],
  source: [
    resolve(__dirname, 'tier-1-definitions/*.json'),
    resolve(__dirname, 'tier-2-definitions/*.json'),
    resolve(__dirname, 'tier-3-definitions/*.json'),
  ],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: `${__dirname}/`,
      prefix: 'ds',
      files: [
        {
          destination: CSS_OUTPUT_FILE,
          format: 'css/variables',
          options: {
            outputReferences: true,
            // Every token's comment already lives in tokens.docs.json, where the
            // Foundation pages read it: the stylesheet only carries the header.
            formatting: { commentStyle: 'none' },
          },
        },
      ],
    },
    docs: {
      // Same transforms and prefix as css, so names and values match tokens.css.
      transformGroup: 'css',
      buildPath: `${__dirname}/`,
      prefix: 'ds',
      files: [
        { destination: DOCS_OUTPUT_FILE, format: 'json/docs' },
        { destination: REFERENCE_OUTPUT_FILE, format: 'mdx/reference' },
      ],
    },
  },
});

function readCommittedOutput(destination) {
  const filePath = resolve(__dirname, destination);
  return existsSync(filePath) ? readFileSync(filePath, 'utf8') : null;
}

async function checkOutputIsCurrent() {
  const platformOutputs = await Promise.all(
    Object.keys(sd.platforms).map((platform) => sd.formatPlatform(platform)),
  );
  const staleFiles = platformOutputs
    .flat()
    .filter(
      (generatedFile) => generatedFile.output !== readCommittedOutput(generatedFile.destination),
    )
    .map((generatedFile) => basename(generatedFile.destination));

  if (staleFiles.length > 0) {
    console.error(
      `❌ Out of date with the token JSON: ${staleFiles.join(', ')}. Run: npm run tokens:build`,
    );
    process.exit(1);
  }
  console.log(
    `✅ ${CSS_OUTPUT_FILE}, ${DOCS_OUTPUT_FILE} and ${basename(REFERENCE_OUTPUT_FILE)} are up to date.`,
  );
}

if (isCheck) {
  await checkOutputIsCurrent();
} else {
  await sd.buildAllPlatforms();
  console.log('✅ Design System tokens built successfully.');
}
