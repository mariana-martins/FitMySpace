import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

/*
 * The design-system manifest and llms.txt (phase 7 of the continuity plan): a machine-readable
 * index of every component, pattern and foundation page, generated from the sources that already
 * document them — the stories (titles, subcomponents, JSDoc), the types files (props) and the
 * patterns' MDX pages (descriptions).
 *
 *   npm run manifest:build   writes src/components/design-system/manifest.json and llms.txt
 *   npm run manifest:check   fails when the committed files do not match the sources (CI runs it)
 *
 * llms.txt follows https://llmstxt.org; the staticDirs entry in .storybook/main.ts copies it to
 * the published Storybook site root, where LLMs look for it.
 */

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DESIGN_SYSTEM_ROOT = join(REPO_ROOT, 'src', 'components', 'design-system');
const MANIFEST_PATH = join(DESIGN_SYSTEM_ROOT, 'manifest.json');
const LLMS_TXT_PATH = join(REPO_ROOT, 'llms.txt');
const STORYBOOK_BASE_URL = 'https://mariana-martins.github.io/FitMySpace';

const CATEGORY_ORDER = [
  'Actions',
  'Forms',
  'Navigation',
  'Display',
  'Feedback',
  'Overlays',
  'Typography',
  'Utilities',
];
const GROUP_ORDER = ['Page Sections', 'Tasks', 'Pages', 'Guides'];
const FOUNDATION_ORDER = [
  'Colour',
  'Typography',
  'Spacing',
  'Size',
  'Aspect Ratio',
  'Radii',
  'Border Width',
  'Shadow',
  'Layer',
  'Focus',
  'Motion',
];

// The pages that are neither a component, a pattern nor a foundation, by their source file.
const START_HERE_PAGES = [
  { name: 'Introduction', source: 'introduction/Introduction.stories.tsx' },
  { name: 'Contributing & Accessibility', source: 'contributing/Contributing.mdx' },
  { name: 'Patterns Overview', source: 'patterns/Overview.stories.tsx' },
];
const OPTIONAL_PAGES = [{ name: 'Changelog', source: 'changelog/Changelog.mdx' }];

const A11Y_LINE_PATTERN =
  /aria-|role=|screen reader|screen-reader|keyboard|focus|visually ?hidden|live region|WCAG/i;
const A11Y_LINE_LIMIT = 8;

/* --- Story pages ---------------------------------------------------------- */

function findStoryFiles(directoryPath) {
  const storyFiles = [];
  const entries = readdirSync(directoryPath, { withFileTypes: true }).sort(byName);
  for (const entry of entries) {
    const entryPath = join(directoryPath, entry.name);
    if (entry.isDirectory()) {
      storyFiles.push(...findStoryFiles(entryPath));
    } else if (entry.name.endsWith('.stories.tsx')) {
      storyFiles.push(entryPath);
    }
  }
  return storyFiles;
}

function parseStoryMeta(storyFilePath) {
  const storyText = readFileSync(storyFilePath, 'utf8');
  // The meta block ends with `})` at column 0; nested objects close indented.
  const metaBlock = /preview\.meta\(\{([\s\S]*?)\n\}\)/.exec(storyText)?.[1] ?? storyText;
  const title = /title:\s*'([^']+)'/.exec(metaBlock)?.[1];
  if (title === undefined) return undefined;
  const component = /component:\s*([A-Za-z0-9_]+)/.exec(metaBlock)?.[1];
  const hasAutodocs = /tags:\s*\[[^\]]*'autodocs'/.test(metaBlock);
  const firstStory = /export const ([A-Za-z0-9_]+) = meta\.story\(/.exec(storyText)?.[1];
  const subcomponentsBlock = /subcomponents:\s*\{([^}]*)\}/.exec(metaBlock)?.[1];
  const subcomponents =
    subcomponentsBlock === undefined
      ? []
      : subcomponentsBlock
          .split(',')
          .map((name) => name.trim())
          .filter((name) => name !== '');
  return { title, component, subcomponents, hasAutodocs, firstStory };
}

function classifyPage(title) {
  const segments = title.split('/');
  if (segments[0] !== 'Design System') return undefined;
  if (segments[1] === 'Components' && segments.length === 4) {
    return { kind: 'component', category: segments[2], name: segments[3] };
  }
  if (segments[1] === 'Patterns' && segments.length === 4) {
    return { kind: 'pattern', group: segments[2], name: segments[3] };
  }
  if (segments[1] === 'Foundation' && segments.length === 3) {
    return { kind: 'foundation', name: segments[2] };
  }
  return undefined;
}

// Storybook's own id rule: lower case, and every run of other characters becomes one hyphen
// ("Contributing & Accessibility" is contributing-accessibility).
function sanitizeId(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function storybookIdOf(title) {
  return sanitizeId(title);
}

// A story's id comes from its export name in words: CorePalettes is core-palettes.
function storyIdOf(title, exportName) {
  const words = exportName.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
  return `${storybookIdOf(title)}--${sanitizeId(words)}`;
}

function docsUrlOf(storybookId) {
  return `${STORYBOOK_BASE_URL}/?path=/docs/${storybookId}--docs`;
}

function storyUrlOf(storyId) {
  return `${STORYBOOK_BASE_URL}/?path=/story/${storyId}`;
}

// A page has a Docs page when its meta is tagged autodocs or an MDX page is attached to it;
// the Introduction, the Foundation pages and the Patterns overview have none, so their link
// opens their first story.
function pageUrlOf(storyFilePath, meta) {
  const folderPath = dirname(storyFilePath);
  const hasAttachedMdx = existsSync(join(folderPath, `${folderPath.split('/').pop()}.mdx`));
  if (meta.hasAutodocs || hasAttachedMdx || meta.firstStory === undefined) {
    return docsUrlOf(storybookIdOf(meta.title));
  }
  return storyUrlOf(storyIdOf(meta.title, meta.firstStory));
}

function mdxPageUrlOf(mdxPath) {
  const title = /<Meta title="([^"]+)"/.exec(readFileSync(mdxPath, 'utf8'))?.[1];
  if (title === undefined) throw new Error(`No <Meta title> in ${relative(REPO_ROOT, mdxPath)}`);
  return docsUrlOf(storybookIdOf(title));
}

function sourcePageUrlOf(source) {
  const sourcePath = join(DESIGN_SYSTEM_ROOT, source);
  if (sourcePath.endsWith('.mdx')) return mdxPageUrlOf(sourcePath);
  const meta = parseStoryMeta(sourcePath);
  if (meta === undefined) throw new Error(`No story meta title in ${source}`);
  return pageUrlOf(sourcePath, meta);
}

/* --- JSDoc ----------------------------------------------------------------- */

function componentSourceFiles(folderPath) {
  return readdirSync(folderPath)
    .filter(
      (name) =>
        name.endsWith('.tsx') && !name.endsWith('.stories.tsx') && !name.endsWith('.test.tsx'),
    )
    .sort(byText)
    .map((name) => join(folderPath, name));
}

function findDeclarationJsDoc(folderPath, declarationName) {
  for (const filePath of componentSourceFiles(folderPath)) {
    const sourceText = readFileSync(filePath, 'utf8');
    const sourceFile = ts.createSourceFile(
      filePath,
      sourceText,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    let jsDocText;
    const visit = (node) => {
      if (jsDocText !== undefined) return;
      const isDeclaration =
        (ts.isFunctionDeclaration(node) || ts.isVariableDeclaration(node)) &&
        node.name !== undefined &&
        node.name.getText() === declarationName;
      if (isDeclaration) {
        const comments = ts.getJSDocCommentsAndTags(node);
        if (comments.length > 0) {
          jsDocText = comments.map((comment) => comment.getText()).join('\n');
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sourceFile);
    if (jsDocText !== undefined) return jsDocText;
  }
  return undefined;
}

function jsDocLines(jsDocText) {
  return jsDocText
    .replace(/^\/\*\*/, '')
    .replace(/\*\/\s*$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, ''));
}

function jsDocTagValue(lines, tagName) {
  const line = lines.find((text) => text.startsWith(`@${tagName}`));
  return line === undefined ? undefined : line.slice(tagName.length + 1).trim();
}

function firstParagraph(lines) {
  const paragraph = [];
  for (const line of lines) {
    if (line.startsWith('###') || line.startsWith('@')) break;
    if (paragraph.length > 0 && line.trim() === '') break;
    paragraph.push(line.trim());
  }
  const text = paragraph.join(' ').trim();
  return text === '' ? undefined : text;
}

function accessibilityLines(lines) {
  return lines
    .filter((line) => /^\s*-\s/.test(line) && A11Y_LINE_PATTERN.test(line))
    .slice(0, A11Y_LINE_LIMIT)
    .map((line) =>
      line
        .replace(/^\s*-\s*/, '')
        .replace(/\*\*/g, '')
        .replace(/`/g, '')
        .trim(),
    );
}

/* --- Props ------------------------------------------------------------------- */

function typesFilesIn(folderPath) {
  return readdirSync(folderPath)
    .filter((name) => name.endsWith('.types.ts'))
    .sort(byText)
    .map((name) => join(folderPath, name));
}

function cleanJsDocText(jsDocText) {
  return jsDocText
    .replace(/^\/\*\*/, '')
    .replace(/\*\/\s*$/, '')
    .split('\n')
    .map((line) => line.replace(/^\s*\*\s?/, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function groupProps(members) {
  const grouped = new Map();
  for (const member of members) {
    const entry = grouped.get(member.name) ?? {
      name: member.name,
      typeTexts: [],
      required: true,
      description: undefined,
    };
    if (!entry.typeTexts.includes(member.typeText)) entry.typeTexts.push(member.typeText);
    if (!member.required) entry.required = false;
    if (entry.description === undefined && member.description !== undefined) {
      entry.description = member.description;
    }
    grouped.set(member.name, entry);
  }
  return [...grouped.values()].map((entry) => ({
    name: entry.name,
    type: entry.typeTexts.join(' | '),
    required: entry.required,
    ...(entry.description === undefined ? {} : { description: entry.description }),
  }));
}

function parsePropsFromTypesFile(typesFilePath, propsTypeName) {
  const sourceText = readFileSync(typesFilePath, 'utf8');
  const sourceFile = ts.createSourceFile(
    typesFilePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const localDeclarations = new Map();
  ts.forEachChild(sourceFile, (node) => {
    if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
      localDeclarations.set(node.name.getText(), node);
    }
  });
  const propsDeclaration = localDeclarations.get(propsTypeName);
  if (propsDeclaration === undefined) return undefined;

  const members = [];
  const visited = new Set();

  const collectProperty = (member) => {
    if (!ts.isPropertySignature(member) || member.name === undefined) return;
    const comments = ts.getJSDocCommentsAndTags(member);
    members.push({
      name: member.name.getText(),
      required: member.questionToken === undefined,
      typeText:
        member.type === undefined ? 'unknown' : member.type.getText().replace(/\s+/g, ' ').trim(),
      description: comments.length > 0 ? cleanJsDocText(comments[0].getText()) : undefined,
    });
  };

  // Walks the exported props type through unions, intersections and local aliases; stops at
  // imported types (native props and Radix ones), which the Storybook props table also omits.
  const collect = (node) => {
    if (node === undefined || visited.has(node)) return;
    visited.add(node);
    if (ts.isTypeLiteralNode(node)) {
      for (const member of node.members) collectProperty(member);
      return;
    }
    if (ts.isUnionTypeNode(node) || ts.isIntersectionTypeNode(node)) {
      for (const type of node.types) collect(type);
      return;
    }
    if (ts.isInterfaceDeclaration(node)) {
      for (const member of node.members) collectProperty(member);
      for (const clause of node.heritageClauses ?? []) {
        for (const type of clause.types) collect(type);
      }
      return;
    }
    if (ts.isTypeReferenceNode(node)) {
      const typeName = node.typeName.getText();
      if (typeName.includes('.')) return;
      const localDeclaration = localDeclarations.get(typeName);
      if (localDeclaration !== undefined) {
        collect(
          ts.isTypeAliasDeclaration(localDeclaration) ? localDeclaration.type : localDeclaration,
        );
      }
    }
  };

  collect(ts.isTypeAliasDeclaration(propsDeclaration) ? propsDeclaration.type : propsDeclaration);
  if (members.length === 0) return undefined;
  return groupProps(members);
}

function findProps(folderPath, componentName) {
  const propsTypeName = `${componentName}Props`;
  for (const filePath of typesFilesIn(folderPath)) {
    const props = parsePropsFromTypesFile(filePath, propsTypeName);
    if (props !== undefined) return props;
  }
  return undefined;
}

/* --- Entries ------------------------------------------------------------------ */

function buildComponentEntry(page, storyFilePath, meta) {
  const folderPath = dirname(storyFilePath);
  const componentName = meta.component ?? page.name;
  const jsDocText = findDeclarationJsDoc(folderPath, componentName);
  const lines = jsDocText === undefined ? [] : jsDocLines(jsDocText);

  const entry = {
    name: page.name,
    category: page.category,
    storybookId: storybookIdOf(meta.title),
    url: pageUrlOf(storyFilePath, meta),
  };
  const importLine = jsDocTagValue(lines, 'import');
  if (importLine !== undefined) entry.import = importLine;
  const summary = jsDocTagValue(lines, 'summary');
  if (summary !== undefined) entry.summary = summary;
  if (meta.subcomponents.length > 0) {
    entry.parts = meta.subcomponents.map((partName) => buildPartEntry(folderPath, partName));
  }
  const props = findProps(folderPath, componentName);
  if (props !== undefined) entry.props = props;
  const accessibility = accessibilityLines(lines);
  if (accessibility.length > 0) entry.accessibility = accessibility;
  return entry;
}

function buildPartEntry(folderPath, partName) {
  const entry = { name: partName };
  const jsDocText = findDeclarationJsDoc(folderPath, partName);
  if (jsDocText !== undefined) {
    const lines = jsDocLines(jsDocText);
    const description = firstParagraph(lines);
    if (description !== undefined) entry.description = description;
    const importLine = jsDocTagValue(lines, 'import');
    if (importLine !== undefined) entry.import = importLine;
  }
  const props = findProps(folderPath, partName);
  if (props !== undefined) entry.props = props;
  return entry;
}

function buildPatternEntry(page, storyFilePath, meta) {
  const folderPath = dirname(storyFilePath);
  const folderName = folderPath.split('/').pop();
  const entry = {
    name: page.name,
    group: page.group,
    storybookId: storybookIdOf(meta.title),
    url: pageUrlOf(storyFilePath, meta),
  };
  const summary = mdxFirstParagraph(join(folderPath, `${folderName}.mdx`));
  if (summary !== undefined) entry.summary = summary;
  return entry;
}

function mdxFirstParagraph(mdxPath) {
  if (!existsSync(mdxPath)) return undefined;
  const lines = readFileSync(mdxPath, 'utf8').split('\n');
  const titleIndex = lines.findIndex((line) => line.includes('<Title />'));
  const body = titleIndex === -1 ? lines : lines.slice(titleIndex + 1);
  const paragraph = [];
  for (const line of body) {
    if (line.startsWith('###') || line.startsWith('<')) break;
    if (paragraph.length > 0 && line.trim() === '') break;
    paragraph.push(line);
  }
  const text = paragraph
    .join(' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return text === '' ? undefined : text;
}

function buildTokenReferenceEntry() {
  const entry = {
    name: 'Token Reference',
    storybookId: 'design-system-foundation-token-reference',
    url: docsUrlOf('design-system-foundation-token-reference'),
  };
  // The generated page has no <Title />: its summary is the first paragraph under the H1.
  const mdxPath = join(DESIGN_SYSTEM_ROOT, 'foundations', 'token-reference', 'TokenReference.mdx');
  if (!existsSync(mdxPath)) return entry;
  const lines = readFileSync(mdxPath, 'utf8').split('\n');
  const headingIndex = lines.findIndex((line) => line.startsWith('# '));
  const paragraph = [];
  let started = false;
  for (const line of lines.slice(headingIndex + 1)) {
    if (line.trim() === '') {
      if (started) break;
      continue;
    }
    started = true;
    paragraph.push(line);
  }
  const text = paragraph.join(' ').replace(/\s+/g, ' ').trim();
  if (text !== '') entry.summary = text;
  return entry;
}

/* --- Manifest and llms.txt ------------------------------------------------------ */

function byText(first, second) {
  return first.localeCompare(second);
}

function byName(first, second) {
  return byText(first.name, second.name);
}

function orderIn(knownOrder, name) {
  const index = knownOrder.indexOf(name);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}

function buildManifest() {
  const components = [];
  const patterns = [];
  const foundations = [];

  for (const folder of ['ui', 'foundations', 'patterns']) {
    for (const storyFilePath of findStoryFiles(join(DESIGN_SYSTEM_ROOT, folder))) {
      const meta = parseStoryMeta(storyFilePath);
      if (meta === undefined) continue;
      const page = classifyPage(meta.title);
      if (page === undefined) continue;
      if (page.kind === 'component') {
        components.push(buildComponentEntry(page, storyFilePath, meta));
      } else if (page.kind === 'pattern') {
        patterns.push(buildPatternEntry(page, storyFilePath, meta));
      } else {
        foundations.push({
          name: page.name,
          storybookId: storybookIdOf(meta.title),
          url: pageUrlOf(storyFilePath, meta),
        });
      }
    }
  }

  components.sort(
    (first, second) =>
      orderIn(CATEGORY_ORDER, first.category) - orderIn(CATEGORY_ORDER, second.category) ||
      byName(first, second),
  );
  patterns.sort(
    (first, second) =>
      orderIn(GROUP_ORDER, first.group) - orderIn(GROUP_ORDER, second.group) ||
      byName(first, second),
  );
  foundations.sort(
    (first, second) =>
      orderIn(FOUNDATION_ORDER, first.name) - orderIn(FOUNDATION_ORDER, second.name) ||
      byName(first, second),
  );

  return {
    generatedBy:
      'npm run manifest:build — generated from the stories, the types files and the MDX pages; do not edit by hand',
    storybook: `${STORYBOOK_BASE_URL}/`,
    components,
    patterns,
    foundations,
    tokenReference: buildTokenReferenceEntry(),
  };
}

// The components the app can import: one `export *` line per component folder in the entry point.
// The manifest lists more pages than that, because Typography documents each of its four parts on
// a page of its own and VisuallyHidden documents Radix's component.
function countEntryPointComponents() {
  const entryPoint = readFileSync(join(DESIGN_SYSTEM_ROOT, 'index.ts'), 'utf8');
  return entryPoint.match(/^export \* from '\.\/ui\//gm)?.length ?? 0;
}

// A compound component's parts, named in its line so an agent reading only llms.txt finds them.
function partsNote(component) {
  if (component.parts === undefined) return '';
  return ` Parts: ${component.parts.map((part) => part.name).join(', ')}.`;
}

function buildLlmsTxt(manifest) {
  const lines = [
    '# Nook UI',
    '',
    `> Nook UI, a design system for calm, accessible interfaces, first built for FitMySpace, a search engine for home organisation products: ${countEntryPointComponents()} components on ${manifest.components.length} component pages, ${manifest.patterns.length} recipes and ${manifest.foundations.length} foundation pages, each documented with its purpose, props, accessibility notes and usage guidance. Every component and part is imported from \`@/components/design-system\`.`,
    '',
    "The machine-readable manifest — every component's props and accessibility notes — is `src/components/design-system/manifest.json` in the repository: https://github.com/mariana-martins/FitMySpace/blob/main/src/components/design-system/manifest.json",
    '',
    '## Start Here',
    '',
    ...START_HERE_PAGES.map((page) => `- [${page.name}](${sourcePageUrlOf(page.source)})`),
    '',
    '## Components',
    '',
  ];
  for (const component of manifest.components) {
    const note = component.summary === undefined ? '' : `: ${component.summary}`;
    lines.push(`- [${component.name}](${component.url})${note}${partsNote(component)}`);
  }
  lines.push('', '## Patterns', '');
  for (const pattern of manifest.patterns) {
    const note = pattern.summary === undefined ? '' : `: ${pattern.summary}`;
    lines.push(`- [${pattern.name}](${pattern.url})${note}`);
  }
  lines.push('', '## Foundations', '');
  for (const foundation of manifest.foundations) {
    lines.push(`- [${foundation.name}](${foundation.url})`);
  }
  const tokenReference = manifest.tokenReference;
  const tokenNote = tokenReference.summary === undefined ? '' : `: ${tokenReference.summary}`;
  lines.push(`- [${tokenReference.name}](${tokenReference.url})${tokenNote}`);
  // llmstxt.org: links under "Optional" can be skipped when a shorter context is needed.
  lines.push('', '## Optional', '');
  for (const page of OPTIONAL_PAGES) {
    lines.push(`- [${page.name}](${sourcePageUrlOf(page.source)})`);
  }
  lines.push('');
  return lines.join('\n');
}

function main() {
  const manifest = buildManifest();
  const manifestText = `${JSON.stringify(manifest, null, 2)}\n`;
  const llmsText = buildLlmsTxt(manifest);

  if (process.argv.includes('--check')) {
    const outOfDate = [];
    if (!existsSync(MANIFEST_PATH) || readFileSync(MANIFEST_PATH, 'utf8') !== manifestText) {
      outOfDate.push('src/components/design-system/manifest.json');
    }
    if (!existsSync(LLMS_TXT_PATH) || readFileSync(LLMS_TXT_PATH, 'utf8') !== llmsText) {
      outOfDate.push('llms.txt');
    }
    if (outOfDate.length > 0) {
      console.error(
        `Out of date: ${outOfDate.join(', ')}. Run npm run manifest:build and commit the result.`,
      );
      process.exitCode = 1;
      return;
    }
    console.log('manifest.json and llms.txt match the stories, types and MDX pages.');
    return;
  }

  writeFileSync(MANIFEST_PATH, manifestText);
  writeFileSync(LLMS_TXT_PATH, llmsText);
  console.log(
    `Wrote ${relative(REPO_ROOT, MANIFEST_PATH)} and ${relative(REPO_ROOT, LLMS_TXT_PATH)}.`,
  );
}

main();
