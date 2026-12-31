export const DEFAULT_REPOSITORIES = [
  {
    name: 'Official Repository',
    url: 'https://itsplk.github.io/ps5-payloads-mirror/payloads_v2.json',
  },
  {
    name: 'PS5 Payloads (NG)',
    url: 'https://corgan2222.github.io/PS5-Repository-List/json/payload_all.json',
  },
];
export const DEFAULT_REPOSITORY = DEFAULT_REPOSITORIES[0];

const MAX_PAYLOADS = 4096;

export function normalizeRepositoryUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Enter a valid repository URL.');
  }

  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Repository URLs must use HTTP or HTTPS and cannot contain credentials.');
  }

  url.hash = '';
  return url.href;
}

export function parseRepositoryCatalog(data, sourceUrl) {
  const payloads = Array.isArray(data)
    ? data
    : data && typeof data === 'object' && Array.isArray(data.payloads)
      ? data.payloads
      : null;

  if (!payloads) {
    throw new Error('Repository JSON must be a payload array or contain a payloads array.');
  }
  if (payloads.length > MAX_PAYLOADS) {
    throw new Error(`Repository contains more than ${MAX_PAYLOADS} payloads.`);
  }

  const url = normalizeRepositoryUrl(sourceUrl);
  const fallbackName = new URL(url).hostname;
  const name = !Array.isArray(data) && typeof data.name === 'string' && data.name.trim()
    ? data.name.trim()
    : fallbackName;
  const entries = [];

  for (const item of payloads) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    if (typeof item.name !== 'string' || !item.name.trim()
      || typeof item.filename !== 'string' || !item.filename.trim()
      || typeof item.url !== 'string') continue;

    let payloadUrl;
    try {
      payloadUrl = normalizeRepositoryUrl(item.url);
    } catch {
      continue;
    }

    entries.push({
      ...item,
      name: item.name.trim(),
      filename: item.filename.trim(),
      url: payloadUrl,
      version: typeof item.version === 'string' ? item.version : '',
      description: typeof item.description === 'string' ? item.description : '',
      category: typeof item.category === 'string' ? item.category : '',
      author: typeof item.author === 'string' ? item.author : '',
      source_name: name,
      source_url: url,
    });
  }

  if (!entries.length) {
    throw new Error('Repository contains no valid payload entries.');
  }

  return { name, url, payloads: entries, skipped: payloads.length - entries.length };
}

export function searchPayloads(payloads, query) {
  const terms = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return payloads;

  return payloads.filter((payload) => {
    const text = [
      payload.name,
      payload.filename,
      payload.version,
      payload.description,
      payload.category,
      payload.author,
      payload.source_name,
    ].filter((value) => typeof value === 'string').join(' ').toLowerCase();

    return terms.every((term) => text.includes(term));
  });
}
