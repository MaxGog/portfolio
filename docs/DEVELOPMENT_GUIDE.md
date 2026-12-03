# Development Guide

## 1. Principles

- Prefer readable, explicit code over clever abstractions.
- Keep the site dependency-free unless a concrete need justifies a dependency.
- Keep content in JSON and presentation in HTML/CSS/JS.
- Reuse shared components, but do not build a generic framework.
- Make incremental changes and keep each change easy to review.

## 2. Naming conventions

- Files and folders: lowercase kebab-case.
- JavaScript variables/functions: `camelCase`.
- CSS custom properties: `--kebab-case`.
- JSON IDs: lowercase kebab-case.
- CSS classes: consistent kebab-case, e.g. `.project-card`.

## 3. HTML

- Use semantic landmarks: `header`, `nav`, `main`, `section`, `footer`.
- Each page has one clear `h1`.
- Images need meaningful `alt` text; decorative images use empty alt text.
- Buttons perform actions; anchors navigate.
- Include language metadata and viewport metadata.
- Avoid inline styles except for genuinely data-driven values.

## 4. CSS

- Put shared values in `variables.css`.
- Avoid duplicating component styles in page stylesheets.
- Use mobile-first responsive rules where practical.
- Include focus-visible states.
- Respect reduced-motion preferences.
- Avoid fixed widths that cause overflow.

## 5. JavaScript

- Use ES modules if the chosen browser support target permits them.
- Keep modules small and purpose-specific.
- Check for required DOM roots before initializing page-specific behavior.
- Handle fetch errors and missing data.
- Avoid global mutable state.
- Do not use `eval` or inject untrusted strings through `innerHTML`.
- Use DOM APIs and `textContent` for content rendering.

## 6. Local development

Because the site fetches JSON, run it through a local HTTP server rather than opening files directly.

Example using Python:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## 7. Before committing

- Check every page at desktop and mobile widths.
- Test the side navigation and mobile menu.
- Switch between English and Russian.
- Test catalogue loading, unknown IDs and empty states.
- Check all external links.
- Check browser console for errors.
- Verify relative paths under `/portfolio/`.
- Confirm there are no accidental secrets, private files or unlicensed assets.

## 8. Commit style

Recommended commit prefixes:

- `docs:` documentation changes
- `feat:` new functionality
- `fix:` bug fixes
- `style:` visual-only changes
- `refactor:` code restructuring
- `content:` catalogue, copy or asset updates
- `chore:` repository maintenance

Examples:

```text
docs: define portfolio architecture
feat: add responsive side navigation
content: add CharacterBook to applications
fix: correct project detail links
```


## Shared layout

Edit the global site chrome in `components/header.html`, `components/navigation.html` and `components/footer.html`. These files are loaded by `js/components.js` into the matching `data-shared-*` outlets on every page. Keep page-specific content inside that page's `<main id="main-content">` element.

The `{{root}}` token in shared fragments is replaced with the page's `data-root` value (`./` on `index.html`, `../` on files in `pages/`). Use it for shared links and assets so the project works both at the repository root and on GitHub Pages project paths.

Shared fragments are fetched at runtime, so run the site through a local HTTP server; opening pages directly with `file://` will not work.


## Reusable UI components and LiveTile

`js/ui-components.js` exports reusable markup helpers (`renderMetaChips()`, `renderProjectFallbackIcon()` and `renderScreenshotGallery()`). `js/data.js` exports `fetchJSON(url, { signal })` for consistent, abortable JSON requests.

`js/live-tile.js` exports `createLiveTile(options)`, a reusable Windows 10-inspired image tile. It returns an accessible button that integrates with the shared full-screen image viewer (`js/image-viewer.js`). The component can be mounted in any page or component container:

```js
import { createLiveTile } from "./live-tile.js";

const tile = createLiveTile({
  images: ["assets/photos/photo-01.webp", "assets/photos/photo-02.webp"],
  alt: "Two illustrations from the gallery",
  size: "square", // "large", "wide" or "square"
  interval: 6500,  // milliseconds between flips
  root: "./",
  signal: pageController.signal // optional: clean up when the page unmounts
});

document.querySelector("#my-tile-container").append(tile);
```

Options:

- `images`: one or two image paths or URLs. Two images rotate between the tile faces.
- `alt`: accessible name and full-screen viewer caption.
- `size`: layout class (`large`, `wide`, `square`); the parent grid defines the corresponding spans.
- `interval`: flip interval in milliseconds (minimum 2500).
- `root`: relative asset root for repository subpaths (use `../` from nested pages).
- `className`: optional extra CSS class.
- `signal`: optional `AbortSignal` that clears timers and document-level listeners when the owning page is unmounted.

The component pauses while hovered or focused, stops its timer when the document is hidden, and respects `prefers-reduced-motion`. The shared viewer detects the active tile face, so clicking a tile opens the image currently being displayed.

Pass the current page `AbortSignal` to `createLiveTile()` when creating tiles inside a page lifecycle. This ensures timers and document-level listeners are removed when navigating away.

The home page uses `js/photos.js` to load image paths from `data/photos.json` and create four instances of this component. Add or remove image paths there; paths are relative to the repository root, for example `assets/photos/photo-01.webp`. An optional `interval` value in the JSON controls the home-page flip interval.

## Lightweight pre-commit checks

Run these commands from the repository root:

```bash
# Validate every JSON file
find data -name '*.json' -print0 | while IFS= read -r -d '' file; do
  python3 -m json.tool "$file" >/dev/null || exit 1
done

# Check whitespace errors
git diff --check

# Review the complete change set
git status --short
git diff --stat
git diff
```

Then serve the site locally with `python3 -m http.server 8000` and check all routes, shared fragments, catalogue detail links, language switching, live tiles and browser-console errors. The GitHub Actions Pages workflow runs `npm run check` before publishing pushes to `main`.
