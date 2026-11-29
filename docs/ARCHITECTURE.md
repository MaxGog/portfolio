# Architecture

## 1. Goals

The site is designed to remain:

- easy to maintain without a build pipeline;
- modular without excessive file fragmentation;
- content-driven, with catalogues and translations stored in JSON;
- consistent across all pages through shared layout fragments;
- compatible with GitHub Pages project-site hosting;
- available in English and Russian;
- responsive and keyboard accessible.

## 2. Application shape

This is a static multi-page website. Each route is a physical HTML document. Shared CSS and JavaScript are loaded by each page. The shared site shell is stored once in `components/` and inserted into page outlets by `js/components.js` before the other page modules are initialized.

There is no backend, database, authentication system or private content-management interface.

### Shared layout

| File | Responsibility |
|---|---|
| `components/navigation.html` | Navigation View and mobile backdrop |
| `components/header.html` | Site title bar and brand |
| `components/footer.html` | Shared footer |
| `js/components.js` | Loads fragments, replaces `{{root}}` and provides shared rendering helpers |

Every HTML route, including `404.html`, must provide the three outlets:

```html
<div data-shared-navigation></div>
<div data-shared-header></div>
<div data-shared-footer></div>
```

Page-specific content belongs inside that page's `<main id="main-content">`. Do not copy the shared header or navigation markup into page files.

The root page uses `data-root="./"`; pages in `pages/` and `404.html` use the appropriate root-relative prefix. Shared fragments use `{{root}}` for links and assets so the same component works at both levels.

### Page responsibilities

| Page | Responsibility |
|---|---|
| `index.html` | Introduction, featured sections, live photo tiles and social links |
| `pages/artworks.html` | Platform links, JSON-driven live artwork tiles and commission services |
| `pages/apps.html` | Application catalogue from `data/apps.json` |
| `pages/app-details.html` | Reusable application detail template selected by query ID |
| `pages/games.html` | Game catalogue from `data/games.json` |
| `pages/game-details.html` | Reusable game detail template selected by query ID |
| `404.html` | Not-found page using the same shared site shell |

About content is currently integrated into `index.html`; there is no separate About route.

## 3. Module boundaries

### CSS

| File | Responsibility |
|---|---|
| `variables.css` | Design tokens, theme palettes and compatibility aliases |
| `base.css` | Reset, typography, focus and accessibility defaults |
| `layout.css` | App shell, Navigation View, title bar and footer layout |
| `components.css` | Buttons, tiles, cards, details and social components |
| `pages.css` | Page-specific composition |
| `responsive.css` | Tablet, mobile and reduced-motion behavior |
| `uwp.css` | NavigationView interaction refinements, CommandBar and Pivot styling |

### JavaScript

| File | Responsibility |
|---|---|
| `app.js` | Bootstrap; controls initialization order |
| `components.js` | Loads shared HTML fragments and exposes shared helpers |
| `navigation.js` | Navigation View state, active page and mobile behavior |
| `localization.js` | Loads EN/RU dictionaries and applies translations |
| `command-bar.js` | Renders and handles contextual page commands |
| `pivot.js` | Renders Pivot tabs and applies catalogue/gallery filters |
| `catalog.js` | Loads catalogues, social links and detail-page content |
| `image-viewer.js` | Detects screenshot orientation and provides the accessible full-screen image viewer |
| `live-tiles.js` | Loads image paths from `data/live-tiles.json` and randomizes tile faces |

Keep modules focused. Do not introduce a framework, dependency-injection layer or build system for this static site without a concrete need.

## 4. Initialization order and dependency direction

`js/app.js` performs initialization in this order:

1. Load the shared navigation, header and footer fragments.
2. Initialize navigation behavior and shared utilities.
3. Initialize the CommandBar and Pivot controls.
4. Load the home page's live tiles when that component exists.
5. Load the selected localization dictionary.
6. Initialize catalogues, social links or detail-page content when their containers exist.

The shared fragments must be loaded before modules query elements inside them. Avoid circular imports. Page-specific behavior should be initialized by checking `data-page` or the presence of a known DOM root.

## 5. GitHub Pages base path

The intended repository is `MaxGog/portfolio`, published as a project site at:

`https://maxgog.github.io/portfolio/`

The repository segment is part of the URL. Do not assume the site is hosted at the domain root.

Use relative paths:

- root page: `./css/...`, `./js/...`, `./assets/...`, `./data/...`;
- pages under `pages/`: `../css/...`, `../js/...`, `../assets/...`, `../data/...`;
- links between pages in the same folder: local sibling paths;
- shared fragments: use the `{{root}}` token, resolved from the page's `data-root`.

Do not mix in root-absolute paths such as `/assets/...`; those point to the domain root and break under `/portfolio/`.

Test the published project-site URL, not only localhost. If the repository name or hosting path changes, update the documented URL and review all relative-path assumptions.

## 6. URL and catalogue routing

Application and game detail pages are templates, not one HTML file per project. They read a stable ID from the query string:

- `pages/app-details.html?id=characterbook`
- `pages/game-details.html?id=deburg-mary-story`

The page loads the corresponding JSON file and finds the record by `id`. Missing or unknown IDs must produce a useful not-found state and a link back to the catalogue. Never use array indexes as public project identifiers.

## 7. Data loading and failure states

All JSON and shared fragments are fetched at runtime. Therefore:

- run through a local HTTP server; `file://` is not supported;
- handle failed fetches and malformed JSON;
- show an empty state when a catalogue has no entries;
- show an error state when data cannot be loaded;
- do not silently swallow errors.

GitHub Pages serves static files; it does not execute server-side code.

## 8. Localization

English (`en`) and Russian (`ru`) are supported.

- UI strings belong in `data/localization/en.json` and `ru.json`.
- Both dictionaries must keep the same key structure.
- Stable translation keys are used in markup, not translated text.
- The selected language is stored in browser local storage; the browser language is used as the initial preference when no saved preference exists.
- Catalogue records use localized objects such as `{ "en": "...", "ru": "..." }`.

## 9. External destinations and content

The home page renders the social directory from `data/socials.json`. The Artworks page links to external galleries; it does not mirror artwork or scrape those platforms. Keep featured gallery cards synchronized with the corresponding entries in the social directory.

Application and game records may link to source repositories, app stores, game stores or official project destinations. Do not invent URLs, product details or release statuses. External links opened in a new tab should use `target="_blank"` with `rel="noopener noreferrer"`.

## 10. GitHub Pages deployment

The current site is plain static HTML/CSS/JavaScript and needs no build step. The recommended deployment is **Deploy from a branch**, using `main` and the repository root (`/`). Do not configure a second, competing deployment workflow unless a future build or validation requirement justifies GitHub Actions.

The `.nojekyll` marker tells GitHub Pages not to run Jekyll processing over the static files.

## 11. Non-goals

- Backend or database.
- User accounts and comments.
- Admin dashboard or CMS.
- Uploading artwork through the website.
- Automated scraping from social platforms.
- Client-side framework or mandatory bundler.
- Analytics until privacy and consent requirements are decided.


## Screenshot image viewer

App and game detail galleries render each screenshot as a button. `image-viewer.js` uses event delegation so it also works for content inserted after page load. It opens the original image in a native `<dialog>`, supports Escape and an explicit close control, and classifies screenshot aspect ratios after image loading to adapt the gallery grid.
