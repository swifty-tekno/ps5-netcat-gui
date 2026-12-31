import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_REPOSITORIES,
  DEFAULT_REPOSITORY,
  normalizeRepositoryUrl,
  parseRepositoryCatalog,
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

test('default sources include Payload Manager and Payloads (NG) catalogs in order', () => {
  assert.equal(DEFAULT_REPOSITORY.url, 'https://itsplk.github.io/ps5-payloads-mirror/payloads_v2.json');
  assert.deepEqual(DEFAULT_REPOSITORIES.map(({ name }) => name), [
    'Official Repository',
    'PS5 Payloads (NG)',
  ]);
  assert.equal(
    DEFAULT_REPOSITORIES[1].url,
    'https://corgan2222.github.io/PS5-Repository-List/json/payload_all.json',
  );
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
