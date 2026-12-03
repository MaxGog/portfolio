# Architecture

The site is a dependency-free static website with a small client-side router. It keeps the existing HTML/CSS/JSON content model and is deployable to GitHub Pages.

## Application shell

`index.html` (and the equivalent direct-entry documents under `pages/`) provides the document shell and stable outlets:

- `[data-shared-navigation]` — sidebar navigation
- `[data-shared-header]` — top bar
- `[data-command-bar]` — contextual command bar
- `#main-content` — the only region replaced during client-side navigation
- `[data-shared-footer]` — footer

`js/components.js` loads the three shared HTML fragments once per document and exports common escaping, localization and asset-path helpers. The router never replaces the shell, so the header, navigation, command bar container, footer, and their event handlers persist while navigating.

## Routing

`js/router.js` uses the History API (`pushState`, `popstate`) and fetches the destination HTML document. It parses the response and imports only `#main-content` into the current document. It updates the URL, page metadata, localized document title (`data-title-key`), active navigation item, command bar and page modules.

Supported routes are declared in one place in `js/router.js`. The real catalogue and detail documents are `pages/projects.html` and `pages/project-details.html`; `/pages/apps.html`, `/pages/games.html`, `/pages/app-details.html` and `/pages/game-details.html` are client-side aliases that resolve to those documents and are not standalone files. Unknown or external URLs are left to the browser. If a route fetch fails, the router falls back to a normal page navigation. Query strings (including project `?id=` values) are preserved.

## Page lifecycle

`js/app.js` owns the current page lifecycle. Before mounting a new page it aborts the previous page's `AbortController`. Page modules receive its `signal` and attach document-level listeners with that signal. Artwork rotation timers and LiveTile timers/listeners are cleared when their page is unmounted. Data requests receive the same signal, so stale route requests cannot overwrite the next page. Page-local DOM listeners disappear naturally when `#main-content` is replaced.

- `mount`: `initPhotos`, `initContentPages`, `initArtworkPage`, `initFursonaPage`, `initCollaborationsPage` and `initOrdersPage`, together with `initPivotControls`
- `unmount`: abort the current page controller; page-scoped listeners are removed and LiveTile timers are stopped
- persistent modules: localization, navigation, command bar, image viewer

## Data and assets

`js/data.js` provides the shared `fetchJSON(url, { signal })` helper. Reusable visual fragments live in `js/ui-components.js`; interactive LiveTile behavior lives in `js/live-tile.js`. Page modules compose these helpers rather than duplicating their markup.

JSON files in `data/` remain the source of truth for catalogues, artwork, commissions, social links, live tiles and translations. Services/modules resolve asset and data paths against the deployment base path, including GitHub Pages project sites.

## Adding a page

1. Add a real HTML document under `pages/` with the shared shell outlets and a unique `data-page` value.
2. Add its route and title to `ROUTES` in `js/router.js`.
3. Add a page initializer to `renderPage` in `js/app.js` if the page needs behavior or data.
4. Add its navigation/command-bar behavior if applicable.
5. Add matching EN/RU translation keys and set the page `data-title-key` on its HTML entry point.
6. Run `npm run check` and test both a direct URL and an in-app transition.

## Design constraints

- No framework or runtime dependency is required.
- The shell is persistent; only `#main-content` is swapped.
- Every route must remain directly addressable for static hosting and browser refreshes.
- Page modules must scope global listeners and timers to the supplied abort signal.


## CommandBar and catalogue search (regression notes)

The CommandBar is mounted once in the persistent application shell. Its icons use the original local SVG image assets. Build their URLs from the normalized site base path rather than document-relative paths, because `pushState()` changes the document URL and therefore changes how relative paths resolve. The site base path is normalized to an absolute pathname during application startup and is used for router and shared-component requests.

On Applications and Games routes, the page's existing `.search-field` is moved into the persistent CommandBar after the route's `#main-content` has been mounted. The original catalogue toolbar is hidden only after that move. Search terms are tracked separately for each catalogue, and the CommandBar uses delegated input handling so navigation does not leave stale event listeners behind. The `js/content-renderer.js` module owns catalogue filtering, social-link rendering and project detail templates. Shared project marks and metadata chips are rendered through `js/ui-components.js`.


### Shared stylesheet policy

All route stylesheets required by SPA-rendered content are loaded by every HTML entry point. Since the router swaps only `#main-content`, route navigation does not execute a new document head; a stylesheet linked only from `pages/artworks.html` would be absent when Artworks is reached from another route. `css/artworks.css` is therefore part of the shared stylesheet set.
The same applies to `css/media-viewer.css`: the viewer dialog lives in the persistent document shell and is used by artwork, fursona and project galleries, so its styles must be present on every entry point, including `index.html` and `404.html`.


## Localization

`data/localization/en.json` and `data/localization/ru.json` are kept structurally identical. Static HTML uses `data-i18n` for text and `data-i18n-placeholder`, `data-i18n-aria-label` or `data-i18n-title` for attributes. The localization layer updates an element’s own text node instead of replacing its children, so inline icons and decorative markup remain intact. Each HTML entry point declares its localized document title with `data-title-key`; the SPA router updates that key during navigation. Keep both dictionaries in sync and run `npm run check` after changing user-facing text.


## Shared project-detail components

Applications and games use the same detail-page composition. `content-renderer.js` supplies
project data; `ui-components.js` owns the reusable project hero, overview/facts layout,
screenshot gallery, metadata chips and store-link action. The project type only controls
optional data (for example, application features and technologies), not a separate visual
template. Store marks are static SVG resources under `assets/icons/stores/` and are referenced
through the site's base-path helper, so they work on nested GitHub Pages routes.

Catalogue filtering, social-link rendering and project-detail composition have a single owner:
`js/content-renderer.js`. Reusable project markup is kept in `js/ui-components.js`.

## Locale and content model

`data/localization/locales.json` is the locale registry. Add a locale tag (prefer canonical
BCP-47, such as `de`, `pt-BR` or `zh-Hans`) to `supportedLocales`, set the default/fallback
policy, and add the matching `data/localization/<locale>.json` dictionary. The language
selector and browser-language negotiation use this registry rather than a hard-coded
English/Russian allowlist.

Localized content fields accept either a plain string (language-neutral content) or an object
whose keys are BCP-47 locale tags, for example `{ "en": "...", "ru": "...", "pt-BR": "..." }`.
Resolution tries the exact locale, its base language, configured fallback locales, then the
field-level/default fallback. This keeps catalog data independent of the currently available
languages and supports regional variants without changing the rendering code.
