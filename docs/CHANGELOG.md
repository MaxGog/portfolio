# Changelog

## 2026-11-29 — CommandBar assets and artwork styling

- Replaced inline/generated CommandBar SVG glyphs with the repository's existing SVG icon files in `assets/icons/`.
- Kept third-party gallery names as text because the repository does not include dedicated brand-mark assets for DeviantArt, Fur Affinity or ArtStation.
- Added dark/light theme handling for the monochrome local icon assets.
- Loaded `css/artworks.css` from every HTML entry point so artwork examples and commission components remain styled after SPA navigation.
- Expanded the manual regression checklist for artwork pivots and CommandBar asset loading.
