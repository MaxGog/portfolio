# Architecture

The site is a dependency-free static website with a small client-side router. It keeps the existing HTML/CSS/JSON content model and is deployable to GitHub Pages.

## Application shell

`index.html` (and the equivalent direct-entry documents under `pages/`) provides the document shell and stable outlets:

- `[data-shared-navigation]` — sidebar navigation
- `[data-shared-header]` — top bar
- `[data-command-bar]` — contextual command bar
- `#main-content` — the only region replaced during client-side navigation
- `[data-shared-footer]` — footer

`js/components.js` loads the three shared HTML components once per document. The router never replaces the shell, so the header, navigation, command bar container, footer, and their event handlers persist while navigating.

## Routing

`js/router.js` uses the History API (`pushState`, `popstate`) and fetches the destination HTML document. It parses the response and imports only `#main-content` into the current document. It updates the URL, page metadata, active navigation item, command bar and page modules.

Supported routes are declared in one place in `js/router.js`. Unknown or external URLs are left to the browser. If a route fetch fails, the router falls back to a normal page navigation. Direct visits and refreshes continue to work because each route remains a real HTML file. Query strings (including project `?id=` values) are preserved.

## Page lifecycle

`js/app.js` owns the current page lifecycle. Before mounting a new page it aborts the previous page's `AbortController`. Page modules receive its `signal` and attach document-level listeners with that signal. Artwork rotation timers are cleared when their page is unmounted. Page-local DOM listeners disappear naturally when `#main-content` is replaced.

- `mount`: `initCatalogs`, `initPivotControls`, `initLiveTiles`, `initArtworkPage`
- `unmount`: abort the current page controller; page-scoped listeners are removed and page timers are stopped
- persistent modules: localization, navigation, command bar, image viewer

## Data and assets

JSON files in `data/` remain the source of truth for catalogues, artwork, commissions, social links, live tiles and translations. Services/modules resolve asset and data paths against the deployment base path, including GitHub Pages project sites.

## Adding a page

1. Add a real HTML document under `pages/` with the shared shell outlets and a unique `data-page` value.
2. Add its route and title to `ROUTES` in `js/router.js`.
3. Add a page initializer to `renderPage` in `js/app.js` if the page needs behavior or data.
4. Add its navigation/command-bar behavior if applicable.
5. Run `npm run check` and test both a direct URL and an in-app transition.

## Design constraints

- No framework or runtime dependency is required.
- The shell is persistent; only `#main-content` is swapped.
- Every route must remain directly addressable for static hosting and browser refreshes.
- Page modules must scope global listeners and timers to the supplied abort signal.


## CommandBar and catalogue search (regression notes)

The CommandBar is mounted once in the persistent application shell. Its icons are inline SVGs; do not reference icon files through relative URLs because `pushState()` changes the document URL and therefore changes how relative paths resolve. The site base path is normalized to an absolute pathname during application startup and is used for router and shared-component requests.

On Applications and Games routes, the page's existing `.search-field` is moved into the persistent CommandBar after the route's `#main-content` has been mounted. The original catalogue toolbar is hidden only after that move. Search terms are tracked separately for each catalogue, and the CommandBar uses delegated input handling so navigation does not leave stale event listeners behind. The catalogue module continues to own filtering and rendering.


### Shared stylesheet policy

All route stylesheets required by SPA-rendered content are loaded by every HTML entry point. Since the router swaps only `#main-content`, route navigation does not execute a new document head; a stylesheet linked only from `pages/artworks.html` would be absent when Artworks is reached from another route. `css/artworks.css` is therefore part of the shared stylesheet set.
