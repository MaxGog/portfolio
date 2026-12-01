# Max Upshur — Personal Portfolio

A bilingual personal portfolio and creative hub for Max Upshur. The site brings together artwork, software projects, games and social links in a responsive interface inspired by Windows 10 UWP / Modern UI (2015–2016).

**Live site:** https://maxgog.github.io/portfolio/  
**Repository:** https://github.com/MaxGog/portfolio  
**Status:** actively maintained static website

## What the site contains

| Section | Page | What it does |
|---|---|---|
| Home | `index.html` | Introduction, featured sections, rotating photo tiles and social links |
| Artworks | `pages/artworks.html` | Links to external art galleries and artwork commissions |
| Fursona | `pages/fursona.html` | Character reference, description and fursuit Live Tiles |
| Orders | `pages/orders.html` | Art commissions, website and cross-platform app development |
| Collaborations | `pages/collaborations.html` | Collaborator directory with links to shared videos |
| Projects | `pages/projects.html` | Shared application and game catalogue, filtered by the Projects Pivot |
| Project details | `pages/project-details.html?id=characterbook` | Shared application/game detail template |
| Not found | `404.html` | GitHub Pages 404 page using the shared site shell |

The About content is part of the home page; there is no separate `about.html` route. Artwork stays on its original platforms — this site links to those galleries rather than mirroring them.

## Technology

- HTML5, CSS3 and vanilla JavaScript (ES modules).
- Dependency-free static site with lightweight SPA navigation; real HTML routes remain available for direct visits and refreshes.
- JSON-driven application, game, social and live-tile content.
- Shared HTML fragments for the header, Navigation View and footer.
- English and Russian localization.
- GitHub Pages project-site hosting through GitHub Actions.

## Repository structure

```text
/
├── index.html
├── 404.html
├── components/              # Shared header, navigation and footer fragments
├── pages/                   # Artworks, catalogues and reusable detail pages
├── assets/
│   ├── icons/
│   ├── images/
│   └── photos/
├── css/
│   ├── variables.css        # Design tokens
│   ├── base.css             # Reset, typography and accessibility defaults
│   ├── layout.css           # App shell and page layout
│   ├── components.css       # Shared UI components
│   ├── artworks.css         # Artwork and commission layouts
│   ├── pages.css            # Page-specific composition
│   ├── responsive.css       # Responsive and reduced-motion rules
│   └── uwp.css              # UWP control refinements
├── js/
│   ├── app.js               # Bootstrap and page lifecycle
│   ├── router.js            # History API navigation
│   ├── components.js        # Shared fragments and common formatting helpers
│   ├── data.js              # Shared JSON fetch utility
│   ├── ui-components.js     # Reusable markup helpers (chips, fallbacks, screenshot galleries)
│   ├── navigation.js        # Navigation View behavior
│   ├── localization.js      # EN/RU language handling
│   ├── command-bar.js       # Contextual CommandBar
│   ├── pivot.js             # Pivot filters
│   ├── content-renderer.js  # Catalogues, social links and project detail templates
│   ├── artworks.js          # Artwork and commission sections
│   ├── image-viewer.js      # Full-screen image viewer
│   ├── live-tile.js         # Individual live tile
│   └── photos.js             # Home-page Live Tile collection and lifecycle
├── data/
│   ├── projects.json
│   ├── artworks.json
│   ├── commissions.json
│   ├── socials.json
│   ├── photos.json
│   └── localization/
├── docs/                    # Architecture, design, content and setup guides
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/pages.yml   # Validate and deploy to GitHub Pages
├── .nojekyll
├── .editorconfig
├── .gitattributes
├── .gitignore
├── CONTRIBUTING.md
└── LICENSE
```

## Run locally

The site fetches JSON and shared HTML fragments, so it must be served over HTTP. Do not open `index.html` directly with `file://`.

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000/>.

## Updating the site

- **Applications and games:** edit `data/projects.json`; the shared `pages/projects.html` catalogue filters project types. Put icons and screenshots under `assets/images/apps/<project-id>/` or `assets/images/games/<project-id>/`.
- **Social links:** edit `data/socials.json`.
- **Home and fursona photo tiles:** both pages read their image collection from `data/photos.json`; fursona copy and portrait/reference images live in `data/fursona.json`. Both use `js/live-tile.js` for shared tile behavior.
- **Fursona:** edit `data/fursona.json` for the character name, description, portrait and reference-sheet image.
- **Orders:** edit `data/commissions.json` for art commission details and the `softwareServices` array for website and mobile-app services.
- **Collaborations:** edit `data/collaborations.json`; each person can have an `avatar` path and one or more collaboration entries with platform links.
- **Translations:** update `data/localization/en.json` and `data/localization/ru.json` together.
- **Shared layout:** edit `components/header.html`, `components/navigation.html` or `components/footer.html` once. Do not duplicate these fragments in individual pages.
- **Reusable UI:** use `js/ui-components.js` for shared visual fragments and `js/live-tile.js` for the interactive LiveTile. Keep page orchestration in `js/content-renderer.js` and artwork-specific rendering in `js/artworks.js`.
- **Data loading:** use `fetchJSON()` from `js/data.js` so content requests share error and cancellation behavior.

See [`docs/CONTENT_MODEL.md`](docs/CONTENT_MODEL.md) for the JSON contracts and [`docs/DEVELOPMENT_GUIDE.md`](docs/DEVELOPMENT_GUIDE.md) for the maintenance workflow.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Design system](docs/DESIGN_SYSTEM.md)
- [Content model](docs/CONTENT_MODEL.md)
- [Development guide](docs/DEVELOPMENT_GUIDE.md)
- [Asset guide](docs/ASSET_GUIDE.md)
- [GitHub repository and Pages setup](docs/GITHUB_SETUP.md)
- [AI project context](docs/AI_CONTEXT.md)
- [Contributing](CONTRIBUTING.md)
- [License](LICENSE)

## License and content rights

The repository currently contains a GNU GPL v3 license file. Review its scope before making the repository public: a license for source code does not automatically mean that artwork, character designs, screenshots, photographs, logos or other third-party assets are intended to be freely reused. Make the intended licensing of code and creative assets explicit.

## Client-side navigation

The site uses a lightweight, dependency-free SPA router. Navigation fetches the destination HTML and replaces only `#main-content`; the sidebar, header, command bar container and footer remain mounted. The real catalogue and detail documents are `pages/projects.html` and `pages/project-details.html`; application/game navigation entries are virtual aliases resolved by the router and are not separate HTML files. Route titles and interface text are localized through the shared EN/RU dictionaries. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the routing and page lifecycle contract.

### Validate the project

Requires Node.js 18 or newer (no npm dependencies):

```bash
npm run check
```

This validates JSON data contracts and local asset references, localization keys, HTML references, JavaScript syntax and key SPA component assumptions. GitHub Actions runs this check before deploying to Pages.
