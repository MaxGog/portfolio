# Changelog

## 2026-11-30 — Unified project details and locale architecture

- Unified application and game detail pages around shared hero, overview, facts, screenshot and action renderers.
- Moved store brand marks into local SVG resources under `assets/icons/stores/`; store buttons now resolve assets through the site base path.
- Added a BCP-47 locale registry and registry-driven language negotiation with regional/base-language and configured fallback resolution.
- Extended validation to check every registered locale, shared detail renderers and required local store assets.
- Removed the unused duplicate `js/catalog.js` implementation; `js/content-renderer.js` remains the single active catalogue/detail renderer.

## 2026-11-29 — CommandBar assets and artwork styling

- Replaced inline/generated CommandBar SVG glyphs with the repository's existing SVG icon files in `assets/icons/`.
- Kept third-party gallery names as text because the repository does not include dedicated brand-mark assets for DeviantArt, Fur Affinity or ArtStation.
- Added dark/light theme handling for the monochrome local icon assets.
- Loaded `css/artworks.css` from every HTML entry point so artwork examples and commission components remain styled after SPA navigation.
- Expanded the manual regression checklist for artwork pivots and CommandBar asset loading.


## 2026-11-29 — Reusable components and module naming

- Renamed `js/catalog.js` to `js/content-renderer.js` to reflect its actual responsibility: catalogues, social links and project detail templates.
- Added `js/data.js` with a shared abortable JSON loader.
- Added `js/ui-components.js` for reusable project fallback marks and metadata chips; exported artwork-tile and project-card renderers for reuse.
- Scoped LiveTile timers and document listeners to the active page lifecycle to prevent stale listeners after SPA navigation.
- Updated architecture, development, design, testing and repository documentation.
- Removed macOS archive metadata from the project package.
