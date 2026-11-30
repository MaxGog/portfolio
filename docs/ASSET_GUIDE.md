# Asset Guide — Max Upshur Portfolio

This guide describes which images to prepare, where to put them and how they should be named. The current website can run without these optional images; the existing UWP-inspired visual components remain as fallbacks.

## 1. Recommended directory structure

```text
assets/
├── images/
│   ├── branding/
│   │   ├── maxupshur-avatar.webp
│   │   ├── maxupshur-hero.webp
│   │   └── maxupshur-og.webp
│   ├── artworks/
│   │   ├── featured-01.webp
│   │   ├── featured-02.webp
│   │   └── featured-03.webp
│   ├── apps/
│   │   └── <project-id>/
│   │       ├── icon.webp
│   │       ├── screen-01.webp
│   │       └── screen-02.webp
│   └── games/
│       └── <project-id>/
│           ├── cover.webp
│           ├── screen-01.webp
│           └── screen-02.webp
├── icons/
│   ├── favicon.webp
│   ├── icon.png
│   ├── fursona-kotocup.png
│   ├── home.svg
│   ├── album.svg
│   ├── apps.svg
│   ├── games.svg
│   ├── socials.svg
│   ├── search.svg
│   ├── card.svg
│   ├── code.svg
│   ├── line_horizontal.svg
│   └── arrow_up.svg
└── photos/
    └── photo-01.png
```

## 2. Images to prepare first

| Priority | Image | Suggested dimensions | Placement / purpose |
|---|---|---:|---|
| 1 | Fursona avatar (blue fluffy shark) | 800 × 800 px, square | `assets/icons/fursona-kotocup.png` (current); optional future branding asset |
| 1 | Main hero artwork | 1600 × 1000 px, landscape 16:10 | `assets/images/branding/maxupshur-hero.webp` (optional future asset); replace or complement the geometric hero composition on the home page |
| 1 | Open Graph preview | 1200 × 630 px | `assets/images/branding/maxupshur-og.webp` (optional future asset); link previews in Discord, Telegram and other social apps |
| 2 | Three featured artworks | 1200 × 900 px or larger | `assets/images/artworks/featured-01.webp` etc.; visual previews linking to the original gallery posts |
| 2 | App icons | 512 × 512 px | `assets/images/apps/<project-id>/icon.webp`; application cards and project detail header |
| 2 | App screenshots | 1290 × 2796 px or native device ratio | `assets/images/apps/<project-id>/screen-01.webp`; detail-page screenshot gallery |
| 2 | Game covers | 1200 × 1600 px (3:4) or 1600 × 900 px (16:9) | `assets/images/games/<project-id>/cover.webp`; game catalogue card and detail page |
| 3 | Game screenshots | 1600 × 900 px | `assets/images/games/<project-id>/screen-01.webp`; game detail gallery |

## 3. Visual direction

- Use your own blue fluffy shark fursona as the main visual signature.
- Keep the artwork readable against the site's dark UWP surfaces; avoid baking UI text into images.
- Prefer WebP for raster images. Keep SVG for simple original vector marks; the current favicon is `assets/icons/favicon.webp`.
- Interface SVGs belong in `assets/icons/`. Use the supplied files (`home.svg`, `album.svg`, `apps.svg`, `games.svg`, `socials.svg`, `search.svg`, `card.svg`, `code.svg`, `line_horizontal.svg`, `arrow_up.svg`) through image references rather than redrawing their paths inline. Preserve their filenames and relative paths.
- Screenshot galleries preserve each image's native aspect ratio. Landscape screenshots (ratio 1.25:1 or wider) receive a wider grid span; portrait and near-square screenshots use a regular column. No manual crop or thumbnail variant is required.
- Screenshot thumbnails are keyboard-accessible buttons. Activating one opens the original image in the full-screen viewer; Escape or the close button dismisses it.
- Use a consistent crop and focal point for artwork thumbnails.
- In the dark UWP interface, external SVG image icons (including `search.svg` and the Navigation View toggle) are rendered white with CSS `filter: brightness(0) invert(1)`. CommandBar arrows are inline SVGs and use `stroke: currentColor`; keep the CommandBar foreground color white. No per-file SVG edits are required.

- Do not use platform logos or other third-party artwork unless their usage is permitted. Text initials are acceptable temporary fallbacks.
- Use descriptive alt text for meaningful images; use empty alt text for purely decorative backgrounds.

## 4. Where each image appears

### Home (`index.html`)

The home page combines the introduction, featured sections, rotating photo tiles and social links. Its tile images are configured in `data/photos.json`. The hero currently uses the existing fursona image in a compact visual composition. A future landscape illustration could place the character toward the right side, leaving negative space on the left for the introduction and buttons. A square avatar can be reused in compact profile contexts. A separate About route does not currently exist.

### Artworks (`pages/artworks.html`)

Use three selected artwork thumbnails as editorial previews, each linking to the original post on ArtStation, Fur Affinity or DeviantArt. Avoid copying an entire gallery locally.

### Applications (`pages/projects.html`, Applications pivot)

Each project needs one square icon. Add screenshots only when a detail page exists and the images show the actual application. Screenshots are listed in each project's `screenshots` array in `data/projects.json`; the shared `pages/project-details.html` template renders an aspect-ratio-aware gallery with a full-screen viewer.

### Games (`pages/projects.html`, Games pivot)

Each game needs one cover image. Add gameplay screenshots to its detail page. Do not create placeholder images that imply a game is released when it is only a prototype.

## 5. Before publishing

- Confirm that every image is yours or licensed for this use.
- Compress images and avoid unnecessarily large originals.
- Check that each JSON image path matches the real filename and letter casing.
- Add meaningful alt text when adding image markup.
- Check image loading under the GitHub Pages `/portfolio/` path.
