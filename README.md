# PAYLOAD//SEND: browser-only payload sender for the PS5 elfldr

Live at **https://swifty-tekno.github.io/ps5-netcat-gui/**

No relay and nothing to install. The page talks straight to the
[ps5-payload-dev elfldr](https://github.com/ps5-payload-dev/elfldr), which besides raw ELF over TCP also accepts
`GET http://<ps5>:9021/?uri=<url>[&args=..][&pipe=0]` and **downloads the payload itself**. With the default `pipe=1`,
the payload's stdout streams back over the same HTTP response and shows up in the page console.

- **Catalog search**: use the Payloads and Repositories tabs to search collapsible, source-grouped payload cards with names, versions, filenames, descriptions, and available metadata. Six sources are built in: Official Repository, PS5 Payloads (NG), kstuff-ng-p2k, ElKerninoStuff, ViceFX, and ShadowMountPlus. Add, reorder, hide, and remove sources; the source list, order, and hidden-source choices persist in this browser's local storage. Search matches payload names, filenames, versions, categories, and authors.
- **Repository requests**: fetched catalogs are cached in this browser for three hours and shown immediately when you return. Expired or missing catalogs are fetched on startup; if an update fails, the last saved catalog stays available and failed sources retry once a minute while the page is visible. **REFRESH** checks every source immediately. The two GitHub release `repo.json` assets cannot be read cross-origin by the browser, so GitHub's public Releases API is used to discover their latest assets; the API is also used for ShadowMountPlus, which has no `repo.json`. Other sources are fetched directly.
- **Theme**: cycle between Device, Light, and Dark from the button in the page header. The selection is saved in this browser; Device follows your system setting.
- **From URL**: the selected payload URL goes to the console as-is (e.g. a GitHub release `.elf`). The PS5 must be able to reach it.
- Chrome/Edge: the HTTPS page reaching a LAN IP triggers the *Local Network Access* permission prompt (the page passes
  `targetAddressSpace: 'local'`). Other browsers block that mixed content, so the page offers **OPEN IN NEW TAB**: a top-level
  navigation to the same `http://<ps5>:9021/?uri=...` URL, which works everywhere.
- **PROBE** sends `GET /__payloadsend_probe__`; elfldr answers with an `[elfldr.elf] Error ...` line, which shows it is listening.
- Limitations: sends payloads by URL only; the PS5 must be able to reach the URL. Needs the ps5-payload-dev elfldr (raw-only loaders such as a 9020 bin loader don't speak HTTP).

Add the direct URL to a custom repository's JSON catalog (not its GitHub project page). A catalog may be a bare JSON array or an object with a `payloads` array. Each payload needs `name`, `filename`, and a direct HTTP(S) `url`; the catalog host must allow cross-origin browser requests (CORS). Hide a source from the Repositories tab or restore it using the hidden-source controls above search.

## Build and deploy

Push to `main` to build and deploy with the GitHub Actions workflow. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**. The site is published at:

    https://swifty-tekno.github.io/ps5-netcat-gui/

To build the static site locally, run `sh ./build.sh` on Unix-like systems or `powershell -ExecutionPolicy Bypass -File .\build.ps1` on Windows; the output is written to `dist/`.

## Credits

- [itsPLK's PS5 Payload Manager](https://github.com/itsPLK/ps5-payload-manager) for the original payload catalog.
- [Corgan2222's Payload Manager NG](https://github.com/corgan2222/ps5-payload-manager) and [PS5 Payloads (NG) repository](https://github.com/corgan2222/PS5-Repository-List).
- [heydemoura's ps5-netcat-gui](https://github.com/heydemoura/ps5-netcat-gui), the original sender project this fork builds on.
