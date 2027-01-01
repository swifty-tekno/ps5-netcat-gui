# PAYLOAD//SEND: browser-only payload sender for the PS5 elfldr

Live at **https://swifty-tekno.github.io/ps5-netcat-gui/**

No relay and nothing to install. The page talks straight to the
[ps5-payload-dev elfldr](https://github.com/ps5-payload-dev/elfldr), which besides raw ELF over TCP also accepts
`GET http://<ps5>:9021/?uri=<url>[&args=..][&pipe=0]` and **downloads the payload itself**. With the default `pipe=1`,
the payload's stdout streams back over the same HTTP response and shows up in the page console.

- **Catalog and details**: the catalog spans the page below the sender and console; saved payloads appear in a Favorites section above it. Search source-grouped payload cards with names, versions, descriptions, icons, and available metadata. Select a card to view its details and README, then use **SEND TO PS5** when ready. README Markdown is rendered as text-safe HTML; built-in sources use their project artwork where available, and custom repositories can supply artwork through icon catalogs. Use the star to save favorites, then **FAVORITES** to filter the catalog. Favorites, source list/order, and hidden-source choices persist in this browser's local storage.
- **Share repositories**: use **COPY URL** on a repository in the Repositories tab to copy its source URL for adding in Payload Manager NG. GitHub release sources include their supported port/category options when copied.
- **Repository requests**: fetched catalogs are cached in this browser for three hours and shown immediately when you return. Expired or missing catalogs are fetched on startup; if an update fails, the last saved catalog stays available and failed sources retry once a minute while the page is visible. Icon manifests are fetched only when available and cached locally for seven days. **REFRESH** checks every source immediately. GitHub release catalogs are mirrored into a same-origin snapshot by GitHub Actions every six hours, so visitors do not call the GitHub API or share its per-IP rate limit. The two sources that publish `repo.json` are fetched directly by the build; ShadowMountPlus and ElNino Autoloader release metadata is resolved there. Other sources and payload READMEs are fetched directly.
- **Theme**: cycle between Device, Light, and Dark from the button in the page header. The selection is saved in this browser; Device follows your system setting.
- **From URL**: the selected payload URL goes to the console as-is (e.g. a GitHub release `.elf`). The PS5 must be able to reach it.
- Chrome/Edge: the HTTPS page reaching a LAN IP triggers the *Local Network Access* permission prompt (the page passes
  `targetAddressSpace: 'local'`). Other browsers block that mixed content, so the page offers **OPEN IN NEW TAB**: a top-level
  navigation to the same `http://<ps5>:9021/?uri=...` URL, which works everywhere.
- **PROBE** sends `GET /__payloadsend_probe__`; elfldr answers with an `[elfldr.elf] Error ...` line, which shows it is listening.
- Limitations: sends payloads by URL only; the PS5 must be able to reach the URL. Needs the ps5-payload-dev elfldr (raw-only loaders such as a 9020 bin loader don't speak HTTP).

Add the direct URL to a custom repository's JSON catalog (not its GitHub project page). A catalog may be a bare JSON array or an object with a `payloads` array. Each payload needs `name`, `filename`, and a direct HTTP(S) `url`; the catalog host must allow cross-origin browser requests (CORS). For optional artwork, an object catalog can provide `icons_url` and payloads can reference entries with `icon_key`; the icon JSON should expose an `icons` map of base64 image data URIs. Hide a source from the Repositories tab or restore it using the hidden-source controls above search.

## Build and deploy

Push to `main` to build and deploy with the GitHub Actions workflow. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The site is published at:

    https://swifty-tekno.github.io/ps5-netcat-gui/

To build the static site locally, run `sh ./build.sh` on Unix-like systems or `powershell -ExecutionPolicy Bypass -File .\build.ps1` on Windows; the output is written to `dist/`.

## Credits

- [itsPLK's PS5 Payload Manager](https://github.com/itsPLK/ps5-payload-manager) for the original payload catalog.
- [Corgan2222's Payload Manager NG](https://github.com/corgan2222/ps5-payload-manager) and [PS5 Payloads (NG) repository](https://github.com/corgan2222/PS5-Repository-List).
- [heydemoura's ps5-netcat-gui](https://github.com/heydemoura/ps5-netcat-gui), the original sender project this fork builds on.
