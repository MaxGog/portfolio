# Artworks page content guide

The Artworks page is split into three tabs:

1. **Platforms** — the original DeviantArt, Fur Affinity and ArtStation links remain in `pages/artworks.html`.
2. **Examples** — the live tile gallery is managed by `data/artworks.json`.
3. **Commissions** — the cover image, copy, prices, options and Hipolink links are managed by `data/commissions.json`.

## Add an artwork

1. Copy the image into `assets/images/artworks/`.
2. Open `data/artworks.json`.
3. Find one of the ten starter entries and set its `title`, `image`, optional `description` and optional `url`.
4. Set `enabled` to `true`.

The gallery displays six items at once and rotates through the enabled entries. Change `rotationInterval` to adjust the rotation delay in milliseconds. Use `visibleTiles` to choose five or six visible tiles.

## Update commissions

Open `data/commissions.json` and update `coverImage`, `intro`, `services`, `extras` or `notes`. The cover image path is relative to the repository root, just like artwork image paths. Prices and options are not calculated by the website; keep them synchronized with the live Hipolink pages.

All user-facing descriptions support both `en` and `ru`. The platform links are intentionally kept in HTML so the first tab's destinations remain explicit and easy to audit.
