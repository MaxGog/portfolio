# Artworks page content guide

The Artworks page is split into three tabs:

1. **Platforms** — the original DeviantArt, Fur Affinity and ArtStation links remain in `pages/artworks.html`.
2. **Examples** — the live tile gallery is managed by `data/artworks.json`.
3. **Commissions** — the cover image, copy, prices, options and Hipolink links are managed by `data/commissions.json`.

## Add an artwork

1. Copy the image into `assets/artworks/`.
2. Open `data/artworks.json`.
3. Add an item with a unique lowercase ID, `title`, `image`, optional `description` and `links` array.

The images remain on this site, while each `links` entry points to the original post on its gallery platform. The current artwork records use plain text titles and descriptions.

The Examples tab lays out up to six tiles in a dense four-column mosaic: the number of visible tiles determines a slot pattern, and rotating artwork keeps each slot's size. On narrow screens the grid uses two columns. Photo tiles on the home and fursona pages use the same compact mosaic and flip horizontally between images.

The fursona artwork gallery uses masonry-style columns so portrait, square and landscape images retain their proportions without empty spaces between tiles.

## Update commissions

Open `data/commissions.json` and update `coverImage`, `services`, `softwareServices` or `notes`. The cover image path is relative to the repository root, just like artwork image paths. Prices and options are not calculated by the website; keep them synchronized with the live Hipolink pages.

Fields stored as localized objects should include both `en` and `ru`. Artwork titles and descriptions are currently plain strings. The platform links are intentionally kept in HTML so the first tab's destinations remain explicit and easy to audit.
