import { writeFile } from 'node:fs/promises';
import {
  DEFAULT_REPOSITORIES,
  parseLatestReleaseCatalog,
  parseRepositoryCatalog,
} from '../public/repository-catalog.mjs';

async function requestJson(url, headers = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (!response.ok) throw new Error(`Request to ${url} failed with HTTP ${response.status}.`);
    return await response.json();
  } catch (error) {
    if (error.name === 'AbortError') throw new Error(`Request to ${url} timed out.`);
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchReleaseCatalog(source) {
  if (source.url.endsWith('/repo.json')) {
    const data = await requestJson(source.url, { Accept: 'application/json' });
    const catalog = parseRepositoryCatalog(data, source.url);
    if (!catalog.iconsUrl && source.iconsUrl) catalog.iconsUrl = source.iconsUrl;
    return catalog;
  }

  if (!source.apiUrl) throw new Error(`${source.name} has no release metadata URL.`);
  const headers = { Accept: 'application/vnd.github+json' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return parseLatestReleaseCatalog(await requestJson(source.apiUrl, headers), source);
}

const repositories = [];
for (const source of DEFAULT_REPOSITORIES.filter((item) => item.type === 'github-release')) {
  const catalog = await fetchReleaseCatalog(source);
  repositories.push({
    url: catalog.url,
    name: catalog.name,
    iconsUrl: catalog.iconsUrl,
    payloads: catalog.payloads,
  });
}

const snapshot = {
  generatedAt: new Date().toISOString(),
  repositories,
};
await writeFile(
  new URL('../public/release-catalog.json', import.meta.url),
  `${JSON.stringify(snapshot, null, 2)}\n`,
  'utf8',
);
console.log(`Updated the static release catalog from ${repositories.length} sources.`);
