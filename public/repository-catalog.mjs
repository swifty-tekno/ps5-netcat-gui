export const DEFAULT_REPOSITORIES = [
  {
    name: 'Official Repository',
    url: 'https://itsplk.github.io/ps5-payloads-mirror/payloads_v2.json',
    iconsUrl: 'https://itsplk.github.io/ps5-payloads-mirror/icons.json',
  },
  {
    name: 'PS5 Payloads (NG)',
    url: 'https://corgan2222.github.io/PS5-Repository-List/json/payload_all.json',
    iconsUrl: 'https://corgan2222.github.io/PS5-Repository-List/json/payload_icons.json',
  },
  {
    name: 'kstuff-ng-p2k',
    url: 'https://github.com/Pharaoh2k/kstuff-ng-p2k/releases/latest/download/repo.json',
    type: 'github-release',
    repository: 'Pharaoh2k/kstuff-ng-p2k',
    assetPrefix: 'kstuff-ng-p2k-',
    iconUrl: 'https://raw.githubusercontent.com/Pharaoh2k/kstuff-ng-p2k/main/.github/assets/kstuff-ng.svg',
    iconPosition: '80% center',
    category: 'Kernel Exploit',
    author: 'Pharaoh2k',
  },
  {
    name: 'ElKerninoStuff (kstuff-ng 14.xx)',
    url: 'https://github.com/Fenix46/kstuff-ng-14.xx/releases/latest/download/repo.json',
    type: 'github-release',
    repository: 'Fenix46/kstuff-ng-14.xx',
    assetName: 'kstuff.elf',
    iconsUrl: 'https://raw.githubusercontent.com/Fenix46/kstuff-ng-14.xx/main/.github/assets/icons.json',
    iconKey: 'elkerninostuff',
    iconUrl: 'https://raw.githubusercontent.com/Fenix46/kstuff-ng-14.xx/main/.github/assets/elkerninostuff-icon.jpg',
    category: 'Kernel Exploit',
    author: 'Fenix46',
  },
  {
    name: 'ViceFX (windystrife)',
    url: 'https://raw.githubusercontent.com/windystrife/ps5-vicefx/main/repo.json',
  },
  {
    name: 'Fenix46/ShadowMountPlus-14.23',
    url: 'https://github.com/Fenix46/ShadowMountPlus-14.23',
    displayUrl: 'https://github.com/Fenix46/ShadowMountPlus-14.23#port=10101&category=Games',
    apiUrl: 'https://api.github.com/repos/Fenix46/ShadowMountPlus-14.23/releases/latest',
    type: 'github-release',
    repository: 'Fenix46/ShadowMountPlus-14.23',
    assetName: 'shadowmountplus.elf',
    iconKey: '2d83b692b57d424d0165cad9be37d9e0abe47a17dca0d7c6b9c05c30c4a0ab90',
    iconSourceUrl: 'https://corgan2222.github.io/PS5-Repository-List/json/payload_all.json',
    iconUrl: 'https://raw.githubusercontent.com/Fenix46/ShadowMountPlus-14.23/main/smp_icon.png',
    category: 'Games',
    author: 'Fenix46',
    port: 10101,
  },
  {
    name: 'ElNino Autoloader',
    url: 'https://github.com/eymenhuda/elnino-autoloader',
    type: 'github-release',
    repository: 'eymenhuda/elnino-autoloader',
    apiUrl: 'https://api.github.com/repos/eymenhuda/elnino-autoloader/releases/latest',
    assetName: 'eymenhuda-elninoautoloader.elf',
    description: 'Offline ElNino WebKit autoloader installer for PS5 firmware 14.00-14.42.',
    category: 'Autoloader',
    author: 'eymenhuda',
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

export function resolveRepositoryAssetUrl(value, sourceUrl) {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const source = new URL(normalizeRepositoryUrl(sourceUrl));
    const asset = new URL(value.trim(), source);
    if (!['http:', 'https:'].includes(asset.protocol)
      || asset.username || asset.password
      || (source.protocol === 'https:' && asset.protocol !== 'https:')) return '';
    asset.hash = '';
    return asset.href;
  } catch {
    return '';
  }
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
  const iconsUrl = !Array.isArray(data) && data && typeof data === 'object'
    ? resolveRepositoryAssetUrl(data.icons_url, url)
    : '';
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

  return { name, url, iconsUrl, payloads: entries, skipped: payloads.length - entries.length };
}

export function getPayloadAuthor(payload) {
  if (typeof payload?.author === 'string' && payload.author.trim()) return payload.author.trim();

  for (const value of [payload?.source, payload?.source_direct, payload?.url]) {
    if (typeof value !== 'string') continue;
    try {
      const url = new URL(value);
      const parts = url.pathname.split('/').filter(Boolean);
      if (url.hostname === 'github.com' && parts.length >= 2) {
        return `${parts[0]}/${parts[1].replace(/\.git$/i, '')}`;
      }
    } catch {
      continue;
    }
  }

  return '';
}

export function parseRepositoryIcons(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)
    || !data.icons || typeof data.icons !== 'object' || Array.isArray(data.icons)) {
    throw new Error('Icon catalog must contain an icons object.');
  }
  const entries = Object.entries(data.icons);
  if (entries.length > 4096) throw new Error('Icon catalog contains more than 4096 entries.');
  const icons = Object.create(null);
  const imagePattern = /^data:image\/(?:png|jpeg|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/;
  for (const [key, value] of entries) {
    if (!key || key.length > 127 || typeof value !== 'string' || value.length > 12288
      || !imagePattern.test(value)) continue;
    icons[key] = value;
  }
  return icons;
}

export function parseLatestReleaseCatalog(release, source) {
  if (!release || typeof release !== 'object' || !Array.isArray(release.assets)) {
    throw new Error('GitHub returned an invalid release.');
  }
  if (typeof release.tag_name !== 'string' || !release.tag_name.trim()) {
    throw new Error('GitHub returned a release without a version tag.');
  }
  if (typeof source.repository !== 'string' || !/^[^/]+\/[^/]+$/.test(source.repository)) {
    throw new Error('Release source is missing a valid GitHub repository.');
  }

  const asset = release.assets.find((item) => {
    if (!item || typeof item.name !== 'string' || !item.name.toLowerCase().endsWith('.elf')) return false;
    if (source.assetName) return item.name.toLowerCase() === source.assetName.toLowerCase();
    return typeof source.assetPrefix === 'string'
      && item.name.toLowerCase().startsWith(source.assetPrefix.toLowerCase());
  });
  if (!asset || typeof asset.browser_download_url !== 'string') {
    throw new Error(`The latest ${source.name} release has no matching ELF asset.`);
  }

  const payloadUrl = normalizeRepositoryUrl(asset.browser_download_url);
  const parsedUrl = new URL(payloadUrl);
  if (parsedUrl.hostname !== 'github.com'
    || !parsedUrl.pathname.startsWith(`/${source.repository}/releases/download/`)) {
    throw new Error('GitHub returned an unexpected release download URL.');
  }

  const url = normalizeRepositoryUrl(source.url);
  return {
    name: source.name,
    url,
    skipped: 0,
    payloads: [{
      id: source.repository,
      name: source.payloadName || source.name,
      filename: asset.name,
      url: payloadUrl,
      source: `https://github.com/${source.repository}`,
      version: release.tag_name.trim(),
      description: source.description || '',
      category: source.category || '',
      author: source.author || '',
      port: source.port || '',
      icon_key: source.iconKey || '',
      source_name: source.name,
      source_url: url,
    }],
    iconsUrl: '',
  };
}

export function parseMirroredReleaseCatalog(snapshot, source) {
  if (!snapshot || typeof snapshot !== 'object' || !Array.isArray(snapshot.repositories)) {
    throw new Error('Static release catalog must contain a repositories array.');
  }
  const record = snapshot.repositories.find((item) => item && item.url === source.url);
  if (!record) {
    throw new Error(`Static release catalog has no entry for ${source.name}.`);
  }
  const catalog = parseRepositoryCatalog({
    name: record.name || source.name,
    icons_url: record.iconsUrl || source.iconsUrl,
    payloads: record.payloads,
  }, source.url);
  if (!catalog.iconsUrl && source.iconsUrl) catalog.iconsUrl = source.iconsUrl;
  return catalog;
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
