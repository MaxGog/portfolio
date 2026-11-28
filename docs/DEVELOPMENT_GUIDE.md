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


## Live photo tiles

Edit `data/live-tiles.json` to add or remove image paths used by the home page's animated photo tiles. Paths are relative to the repository root, for example `assets/photos/photo-01.png`. Keep the referenced files inside the repository and verify their exact case.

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

Then serve the site locally with `python3 -m http.server 8000` and check all routes, shared fragments, catalogue detail links, language switching, live tiles and browser-console errors. GitHub Pages deployment is automatic after pushing to the configured `main` branch.
