import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REPOSITORIES,
  DEFAULT_REPOSITORY,
  getPayloadAuthor,
  normalizeRepositoryUrl,
  parseLatestReleaseCatalog,
  parseMirroredReleaseCatalog,
  parseRepositoryCatalog,
  parseRepositoryIcons,
  resolveRepositoryAssetUrl,
  searchPayloads,
} from '../public/repository-catalog.mjs';

const sourceUrl = 'https://example.com/catalog.json';
const entry = {
  id: 'ftp',
  name: 'FTP Server',
  filename: 'ftpsrv.elf',
  url: 'https://example.com/ftpsrv.elf',
  version: 'v1.2',
  category: 'Networking',
  description: 'A simple server',
};

test('default sources include official, NG, and community catalogs', () => {
  assert.equal(DEFAULT_REPOSITORY.url, 'https://itsplk.github.io/ps5-payloads-mirror/payloads_v2.json');
  assert.deepEqual(DEFAULT_REPOSITORIES.map(({ name }) => name), [
    'Official Repository',
    'PS5 Payloads (NG)',
    'kstuff-ng-p2k',
    'ElKerninoStuff (kstuff-ng 14.xx)',
    'ViceFX (windystrife)',
    'Fenix46/ShadowMountPlus-14.23',
    'ElNino Autoloader',
  ]);
  assert.equal(
    DEFAULT_REPOSITORIES[1].url,
    'https://corgan2222.github.io/PS5-Repository-List/json/payload_all.json',
  );
  assert.equal(DEFAULT_REPOSITORIES[0].iconsUrl, 'https://itsplk.github.io/ps5-payloads-mirror/icons.json');
  assert.equal(
    DEFAULT_REPOSITORIES[1].iconsUrl,
    'https://corgan2222.github.io/PS5-Repository-List/json/payload_icons.json',
  );
  const kstuff = DEFAULT_REPOSITORIES[2];
  const elkernino = DEFAULT_REPOSITORIES[3];
  const shadowMount = DEFAULT_REPOSITORIES[5];
  const elnino = DEFAULT_REPOSITORIES[6];
  assert.equal(
    kstuff.iconUrl,
    'https://raw.githubusercontent.com/Pharaoh2k/kstuff-ng-p2k/main/.github/assets/kstuff-ng.svg',
  );
  assert.equal(
    elkernino.iconsUrl,
    'https://raw.githubusercontent.com/Fenix46/kstuff-ng-14.xx/main/.github/assets/icons.json',
  );
  assert.equal(elkernino.iconKey, 'elkerninostuff');
  assert.equal(kstuff.apiUrl, undefined);
  assert.equal(elkernino.apiUrl, undefined);
  assert.equal(shadowMount.iconKey, '2d83b692b57d424d0165cad9be37d9e0abe47a17dca0d7c6b9c05c30c4a0ab90');
  assert.equal(shadowMount.iconSourceUrl, DEFAULT_REPOSITORIES[1].url);
  assert.equal(elnino.repository, 'eymenhuda/elnino-autoloader');
  assert.equal(elnino.apiUrl, 'https://api.github.com/repos/eymenhuda/elnino-autoloader/releases/latest');
  assert.equal(elnino.assetName, 'eymenhuda-elninoautoloader.elf');
});

test('loads mirrored release entries without needing a browser GitHub API request', () => {
  const source = DEFAULT_REPOSITORIES[3];
  const catalog = parseMirroredReleaseCatalog({
    repositories: [{
      url: source.url,
      name: source.name,
      iconsUrl: source.iconsUrl,
      payloads: [{
        ...entry,
        icon_key: source.iconKey,
      }],
    }],
  }, source);
  assert.equal(catalog.name, source.name);
  assert.equal(catalog.iconsUrl, source.iconsUrl);
  assert.equal(catalog.payloads[0].icon_key, source.iconKey);
  assert.throws(() => parseMirroredReleaseCatalog({ repositories: [] }, source), /no entry/);
  assert.throws(() => parseMirroredReleaseCatalog({}, source), /repositories array/);
});

test('builds a safe payload catalog from the latest GitHub ELF release', () => {
  const source = DEFAULT_REPOSITORIES.find(({ name }) => name === 'Fenix46/ShadowMountPlus-14.23');
  const catalog = parseLatestReleaseCatalog({
    tag_name: '1.7beta12-14.23.2',
    assets: [
      { name: 'ShadowMountPlus.zip', browser_download_url: 'https://github.com/Fenix46/ShadowMountPlus-14.23/releases/download/v1/archive.zip' },
      { name: 'shadowmountplus.elf', browser_download_url: 'https://github.com/Fenix46/ShadowMountPlus-14.23/releases/download/v1/shadowmountplus.elf' },
    ],
  }, source);
  assert.equal(catalog.name, source.name);
  assert.equal(catalog.payloads[0].version, '1.7beta12-14.23.2');
  assert.equal(catalog.payloads[0].filename, 'shadowmountplus.elf');
  assert.equal(catalog.payloads[0].category, 'Games');
  assert.equal(catalog.payloads[0].port, 10101);
  assert.equal(catalog.payloads[0].id, source.repository);
  assert.equal(catalog.payloads[0].icon_key, source.iconKey);
  assert.equal(catalog.payloads[0].source, `https://github.com/${source.repository}`);
  assert.throws(() => parseLatestReleaseCatalog({
    tag_name: 'v2',
    assets: [{ name: 'other.elf', browser_download_url: 'https://github.com/Fenix46/ShadowMountPlus-14.23/releases/download/v2/other.elf' }],
  }, source), /no matching ELF asset/);
  assert.throws(() => parseLatestReleaseCatalog({
    tag_name: 'v2',
    assets: [{ name: 'shadowmountplus.elf', browser_download_url: 'https://example.com/shadowmountplus.elf' }],
  }, source), /unexpected release download URL/);
});

test('resolves the latest ElNino Autoloader release asset', () => {
  const source = DEFAULT_REPOSITORIES.find(({ name }) => name === 'ElNino Autoloader');
  const catalog = parseLatestReleaseCatalog({
    tag_name: 'elnino-v1.0.8',
    assets: [{
      name: 'eymenhuda-elninoautoloader.elf',
      browser_download_url: 'https://github.com/eymenhuda/elnino-autoloader/releases/download/elnino-v1.0.8/eymenhuda-elninoautoloader.elf',
    }],
  }, source);
  assert.equal(catalog.payloads[0].name, 'ElNino Autoloader');
  assert.equal(catalog.payloads[0].filename, 'eymenhuda-elninoautoloader.elf');
  assert.equal(catalog.payloads[0].url, 'https://github.com/eymenhuda/elnino-autoloader/releases/download/elnino-v1.0.8/eymenhuda-elninoautoloader.elf');
  assert.equal(catalog.payloads[0].version, 'elnino-v1.0.8');
});

test('normalizes valid source URLs and rejects unsupported or credentialed URLs', () => {
  assert.equal(normalizeRepositoryUrl('https://example.com/catalog.json#top'), sourceUrl);
  assert.throws(() => normalizeRepositoryUrl('file:///catalog.json'), /HTTP or HTTPS/);
  assert.throws(() => normalizeRepositoryUrl('https://user:pass@example.com/catalog.json'), /credentials/);
});

test('parses wrapped catalogs and falls back to the source host for a missing name', () => {
  const wrapped = parseRepositoryCatalog({ name: 'Homebrew', payloads: [entry] }, sourceUrl);
  assert.equal(wrapped.name, 'Homebrew');
  assert.equal(wrapped.payloads[0].source_name, 'Homebrew');
  assert.equal(wrapped.payloads[0].source_url, sourceUrl);

  const bare = parseRepositoryCatalog([entry], sourceUrl);
  assert.equal(bare.name, 'example.com');
  assert.equal(bare.payloads.length, 1);
});

test('gets a payload author or falls back to its GitHub repository', () => {
  assert.equal(getPayloadAuthor({ author: '  Fenix46  ', source: 'https://github.com/owner/repo' }), 'Fenix46');
  assert.equal(
    getPayloadAuthor({ url: 'https://github.com/owner/repo/releases/download/v1/payload.elf' }),
    'owner/repo',
  );
  assert.equal(getPayloadAuthor({ url: 'https://example.com/payload.elf' }), '');
});

test('resolves catalog icon URLs relative to their source without allowing HTTPS downgrade', () => {
  assert.equal(
    resolveRepositoryAssetUrl('icons.json', sourceUrl),
    'https://example.com/icons.json',
  );
  assert.equal(
    parseRepositoryCatalog({ icons_url: '../payload_icons.json', payloads: [entry] }, sourceUrl).iconsUrl,
    'https://example.com/payload_icons.json',
  );
  assert.equal(resolveRepositoryAssetUrl('http://example.com/icons.json', sourceUrl), '');
  assert.equal(resolveRepositoryAssetUrl('data:image/png;base64,AA==', sourceUrl), '');
});

test('accepts only bounded base64 image data URI icons', () => {
  const icons = parseRepositoryIcons({
    icons: {
      valid: 'data:image/png;base64,AA==',
      vector: 'data:image/svg+xml;base64,AA==',
      remote: 'https://example.com/icon.png',
      unsafe: 'data:text/html;base64,AA==',
      oversized: `data:image/png;base64,${'A'.repeat(12288)}`,
    },
  });
  assert.deepEqual(Object.keys(icons), ['valid', 'vector']);
  assert.throws(() => parseRepositoryIcons({}), /icons object/);
});

test('ignores malformed entries but requires at least one valid direct payload URL', () => {
  const catalog = parseRepositoryCatalog({
    payloads: [entry, { ...entry, url: 'javascript:alert(1)' }, { name: 'Missing URL' }],
  }, sourceUrl);
  assert.equal(catalog.payloads.length, 1);
  assert.equal(catalog.skipped, 2);
  assert.throws(() => parseRepositoryCatalog({ payloads: [{ ...entry, url: '/relative.elf' }] }, sourceUrl), /no valid payload/);
  assert.throws(() => parseRepositoryCatalog({ name: 'Empty' }, sourceUrl), /payloads array/);
});

test('search matches case-insensitively across payload metadata and all query terms', () => {
  const payloads = parseRepositoryCatalog({ payloads: [entry] }, sourceUrl).payloads;
  assert.equal(searchPayloads(payloads, 'ftp networking').length, 1);
  assert.equal(searchPayloads(payloads, 'FTP missing').length, 0);
  assert.equal(searchPayloads(payloads, '  ').length, 1);
});
