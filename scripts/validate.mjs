import { readdir, readFile, access } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join, relative, extname } from 'node:path';

const root = new URL('../', import.meta.url).pathname;
const errors = [];
const ok = (message) => console.log(`✓ ${message}`);
const fail = (message) => errors.push(message);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else files.push(path);
  }
  return files;
}

const files = await walk(root);
const jsonFiles = files.filter((file) => extname(file) === '.json');
const parsedJson = new Map();
for (const file of jsonFiles) {
  try { parsedJson.set(file, JSON.parse(await readFile(file, 'utf8'))); }
  catch (error) { fail(`Invalid JSON ${relative(root, file)}: ${error.message}`); }
}
if (!errors.length) ok(`Parsed ${jsonFiles.length} JSON files`);

// Validate every locale declared in the extensible locale registry.
const localeRegistry = parsedJson.get(join(root, 'data/localization/locales.json')) || {};
const supportedLocales = Array.isArray(localeRegistry.supportedLocales) ? localeRegistry.supportedLocales : [];
const dictionaries = {};
for (const locale of supportedLocales) {
  const localeFile = `data/localization/${locale}.json`;
  const dictionary = parsedJson.get(join(root, localeFile));
  if (dictionary) dictionaries[locale] = dictionary;
  else fail(`Could not load locale dictionary ${localeFile}`);
}
function flattenKeys(value, prefix = '') {
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return child && typeof child === 'object' && !Array.isArray(child)
      ? flattenKeys(child, path)
      : [path];
  });
}
const localeKeys = Object.fromEntries(Object.entries(dictionaries)
  .map(([locale, dictionary]) => [locale, new Set(flattenKeys(dictionary))]));
const referenceLocale = localeKeys[localeRegistry.defaultLocale] || localeKeys[supportedLocales[0]];
if (referenceLocale) {
  for (const [locale, keys] of Object.entries(localeKeys)) {
    for (const key of referenceLocale) if (!keys.has(key)) fail(`${locale} locale is missing key: ${key}`);
    for (const key of keys) if (!referenceLocale.has(key)) fail(`${locale} locale has an unexpected key: ${key}`);
  }
  const translationFiles = files.filter((file) => extname(file) === '.html');
  for (const file of translationFiles) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(/(?:data-i18n(?:-[\w-]+)?|data-title-key)=["']([^"']+)["']/g)) {
      const key = match[1];
      for (const [locale, keys] of Object.entries(localeKeys)) {
        if (!keys.has(key)) fail(`Unknown translation key "${key}" for ${locale} in ${relative(root, file)}`);
      }
    }
  }
  if (!errors.length) ok(`Checked ${supportedLocales.length} locale dictionaries and translation references in ${translationFiles.length} HTML fragments/documents`);
}

const assetKeys = new Set([
  'image', 'icon', 'cover', 'coverImage', 'screenshots', 'images',
  'avatar', 'referenceImage', 'portraitImage'
]);
function collectAssets(value, key = '') {
  const found = [];
  if (Array.isArray(value)) {
    for (const item of value) found.push(...collectAssets(item, key));
  } else if (value && typeof value === 'object') {
    for (const [childKey, child] of Object.entries(value)) found.push(...collectAssets(child, childKey));
  } else if (typeof value === 'string' && assetKeys.has(key)) {
    found.push(value);
  }
  return found;
}
for (const file of jsonFiles) {
  const parsed = parsedJson.get(file);
  if (!parsed) continue;
  for (const asset of collectAssets(parsed)) {
    if (!/^(?:\.\/)?assets\//.test(asset)) continue;
    try { await access(join(root, asset.replace(/^\.\//, ''))); }
    catch { fail(`Missing data asset ${asset} referenced by ${relative(root, file)}`); }
  }
}
if (!errors.length) ok('Checked local image and media paths referenced by JSON data');

function validText(value, allowEmpty = false) {
  if (typeof value === 'string') return allowEmpty || Boolean(value.trim());
  return Boolean(value && typeof value === 'object' && !Array.isArray(value)
    && Object.values(value).some((text) => typeof text === 'string' && (allowEmpty || text.trim())));
}

function validateCollection(fileName, validateItem) {
  const file = join(root, `data/${fileName}.json`);
  const collection = parsedJson.get(file);
  if (!collection || !Array.isArray(collection.items)) {
    fail(`data/${fileName}.json must contain an items array`);
    return;
  }
  const ids = new Set();
  collection.items.forEach((item, index) => {
    const label = `data/${fileName}.json items[${index}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      fail(`${label} must be an object`);
      return;
    }
    if (typeof item.id !== 'string' || !/^[\p{Ll}\p{N}]+(?:-[\p{Ll}\p{N}]+)*$/u.test(item.id)) {
      fail(`${label} must have a lowercase kebab-case id`);
    } else if (ids.has(item.id)) {
      fail(`Duplicate id "${item.id}" in data/${fileName}.json`);
    } else {
      ids.add(item.id);
    }
    validateItem(item, label);
  });
}

const projectTypes = new Set(['mobile-app', 'game', 'utility', 'university']);
const projectStatuses = new Set(['in-development', 'released', 'archived', 'prototype']);
validateCollection('projects', (item, label) => {
  if (!projectTypes.has(item.type)) fail(`${label} has unsupported project type: ${item.type}`);
  if (!projectStatuses.has(item.status)) fail(`${label} has unsupported project status: ${item.status}`);
  if (!validText(item.name) || !validText(item.summary)) {
    fail(`${label} must have non-empty name and summary content`);
  }
});
validateCollection('artworks', (item, label) => {
  if (typeof item.title !== 'string' || typeof item.image !== 'string' || !item.image) {
    fail(`${label} must have a title and image path`);
  }
});
validateCollection('fursona-artworks', (item, label) => {
  if (typeof item.image !== 'string' || !item.image) {
    fail(`${label} must have an image path`);
  }
  if (typeof item.author !== 'string' || !item.author.trim()) {
    fail(`${label} must have an author`);
  }
});
validateCollection('socials', (item, label) => {
  if (!validText(item.name) || typeof item.url !== 'string' || !item.url) {
    fail(`${label} must have a name and URL`);
  }
});
validateCollection('collaborations', (item, label) => {
  if (!validText(item.name) || !Array.isArray(item.collaborations)) {
    fail(`${label} must have a name and collaborations array`);
  }
});

function validateUrls(value, label, insideLinks = false) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => validateUrls(item, `${label}[${index}]`, insideLinks));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const isLinkMetadata = key === 'label' || key === 'platform';
      validateUrls(child, `${label}.${key}`, key === 'links' || (insideLinks && !isLinkMetadata));
    }
  } else if (typeof value === 'string' && value.trim()
    && (insideLinks || ['url', 'contactUrl', 'hipolinkUrl'].includes(label.split('.').at(-1)))) {
    try {
      const url = new URL(value);
      const field = label.split('.').at(-1);
      if (!['http:', 'https:'].includes(url.protocol) && !(field === 'contactUrl' && url.protocol === 'mailto:')) {
        throw new Error('unsupported protocol');
      }
    } catch {
      fail(`Invalid external URL "${value}" at ${label}`);
    }
  }
}
for (const file of jsonFiles) {
  const parsed = parsedJson.get(file);
  if (parsed) validateUrls(parsed, relative(root, file));
}
if (!errors.length) ok('Checked content collections, IDs, project types/statuses and external URLs');

const htmlFiles = files.filter((file) => extname(file) === '.html' && !relative(root, file).startsWith('components/'));
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  if (!html.includes('<!doctype html>')) fail(`Missing doctype: ${relative(root, file)}`);
  if (!html.includes('id="main-content"')) fail(`Missing #main-content: ${relative(root, file)}`);
  const base = relative(root, file).split('/').slice(0, -1).join('/');
  const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]);
  for (const ref of refs) {
    if (/^(?:https?:|mailto:|tel:|#|data:|\/\/)/i.test(ref)) continue;
    const pathname = ref.split(/[?#]/)[0];
    if (!pathname || pathname.startsWith('javascript:')) continue;
    const target = join(root, base, pathname);
    // These are intentional SPA aliases resolved by js/router.js to projects.html.
    const virtualRoutes = new Set(["pages/apps.html", "pages/games.html"]);
    if (virtualRoutes.has(pathname.replace(/^\.\//, ""))) continue;
    try { await access(target); }
    catch { fail(`Missing local reference ${ref} in ${relative(root, file)}`); }
  }
}
if (!errors.length) ok(`Checked ${htmlFiles.length} HTML documents and local references`);

const jsFiles = files.filter((file) => extname(file) === '.js' || extname(file) === '.mjs');
for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) fail(`JavaScript syntax error in ${relative(root, file)}: ${result.stderr}`);
}
if (!errors.length) ok(`Checked syntax of ${jsFiles.length} JavaScript files`);

// Regression guards for the SPA CommandBar: use checked-in SVG assets and
// retain the search field in the persistent shell across route transitions.
const commandBarSource = await readFile(join(root, 'js/command-bar.js'), 'utf8');
if (!commandBarSource.includes('view-grid') || !commandBarSource.includes('view-list')) {
  fail('CommandBar is missing catalogue view controls');
}
for (const icon of ['card.svg', 'line_horizontal.svg', 'apps.svg', 'games.svg', 'album.svg', 'socials.svg', 'arrow_up.svg']) {
  try { await access(join(root, 'assets/icons', icon)); }
  catch { fail(`CommandBar references a missing local icon asset: ${icon}`); }
}
if (!commandBarSource.includes('projects: \"apps.svg\"') || !commandBarSource.includes('assets/icons/${file}') || !commandBarSource.includes('bar.prepend(catalogueSearch)') || !commandBarSource.includes('catalogsearch') || !commandBarSource.includes('retainedSearch')) {
  fail('CommandBar local icon paths or catalogue search integration are incomplete');
}
const artworkStylesheet = 'css/artworks.css';
const viewerStylesheet = 'css/media-viewer.css';
for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  if (!html.includes(artworkStylesheet)) {
    fail(`SPA entry point does not load shared artwork styles: ${relative(root, file)}`);
  }
  if (!html.includes(viewerStylesheet)) {
    fail(`SPA entry point does not load shared media viewer styles: ${relative(root, file)}`);
  }
}
const catalogSource = await readFile(join(root, 'js/content-renderer.js'), 'utf8');
if (!catalogSource.includes('document.addEventListener("input"') || !catalogSource.includes('data-catalog-search')) {
  fail('Catalogue search must use delegated input handling so it survives CommandBar remounts');
}
const appSource = await readFile(join(root, 'js/app.js'), 'utf8');
if (!(appSource.indexOf('updateCommandBar(route.page, root)') < appSource.indexOf('localization.refresh()'))) {
  fail('Route context must be updated before localization refresh dispatches languagechange');
}
if (!errors.length) ok('Checked CommandBar icon and search regression guards');

for (const icon of ['google-play-store.svg', 'microsoft-store.svg', 'rustore.svg', 'app-store.svg', 'itch.svg', 'gamejolt.svg']) {
  try { await access(join(root, 'assets/icons/stores', icon)); }
  catch { fail(`Missing local store brand asset: ${icon}`); }
}
const uiSource = await readFile(join(root, 'js/ui-components.js'), 'utf8');
for (const helper of ['renderStoreAction', 'renderProjectHero', 'renderProjectOverview']) {
  if (!uiSource.includes(`function ${helper}`)) fail(`Shared project UI helper is missing: ${helper}`);
}
const detailRenderer = await readFile(join(root, 'js/content-renderer.js'), 'utf8');
if (!detailRenderer.includes('renderProjectHero') || !detailRenderer.includes('renderProjectOverview')) {
  fail('App and game details must use the shared project detail composition');
}


for (const required of ['js/router.js', 'js/app.js', 'js/data.js', 'js/ui-components.js', 'data/localization/locales.json', 'js/content-renderer.js', 'components/header.html', 'components/navigation.html', 'components/footer.html', 'docs/ARCHITECTURE.md', '.github/workflows/pages.yml']) {
  try { await access(join(root, required)); }
  catch { fail(`Required architecture file missing: ${required}`); }
}
if (!errors.length) ok('Required application and documentation files are present');

if (errors.length) {
  console.error(`\n${errors.length} validation error(s):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log('\nProject validation passed.');
}
