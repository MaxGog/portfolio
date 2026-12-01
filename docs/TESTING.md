# Testing and validation

## Automated checks

Run from the repository root:

```bash
npm run check
```

The dependency-free validator checks:

- JSON syntax, unique item IDs, required fields and allowed project types/statuses;
- external URL format and referenced local media paths;
- locale dictionary structure and HTML translation-key references;
- document structure and local `src`/`href` references in full HTML documents;
- JavaScript syntax with the installed Node.js runtime;
- presence of shared application components and the expected SPA CommandBar/catalogue integration.

## Manual browser smoke test

Run a local static server from the repository root, for example:

```bash
python3 -m http.server 8000
```

Verify the following in a browser:

1. Open `/` and confirm the shared navigation, header and footer render.
2. Navigate Home → Applications → Games → Artworks. The shell should remain in place while only the main content changes.
3. Open an application/game detail card and confirm its `?id=` value is preserved.
4. Use browser Back and Forward; the matching page and active navigation item should return.
5. Refresh a nested route directly, such as `/pages/projects.html` or `/pages/project-details.html?id=characterbook`.
6. Switch language and verify the shared shell, CommandBar, accessibility labels, page content and browser tab title translate.
7. On the 404 page, switch languages and verify the heading, explanation, return link and document title translate.
8. On mobile width, open/close the navigation and navigate to another route.
9. Confirm the image viewer works on project screenshots and that artwork tile rotation stops after leaving the Artworks page.

The project intentionally has no bundler or runtime package dependencies.


## CommandBar regression checks

- Open Applications: grid/list icons and the search field must be visible in the CommandBar.
- Type a query, switch to Games, then return to Applications: the correct search control must be present and each catalogue's query must remain independent.
- Open Artworks: platform command icons must render without external image dependencies.
- Navigate between routes using links and browser Back/Forward: CommandBar controls must remain interactive.
- Deploy under a repository subpath (for example GitHub Pages): CommandBar icons and shared assets must not resolve relative to `/pages/`.
- Run `npm run check` to execute the static regression guards.


### CommandBar search route regression

1. Open **Applications** and type a query into the CommandBar search field.
2. Navigate directly to **Games** using the site navigation without visiting Home or Artworks.
3. Confirm the search field remains visible and filters the Games catalogue.
4. Navigate back to **Applications** and confirm the field remains visible and the Applications query is restored.
5. Repeat using browser Back and Forward.
6. Repeat after changing the interface language.

The search control is mounted in the persistent CommandBar. Catalogue pages may replace `#main-content`; search input handling therefore uses delegated document-level events. The CommandBar also retains the existing search node as a fallback while a route is being mounted.


## Shared SPA styles and local CommandBar assets

- `artworks.css` is intentionally loaded by every HTML entry point. The SPA router replaces only `#main-content`, so page-specific stylesheets cannot be assumed to load when navigating client-side.
- Confirm the Illustrations → Examples pivot shows the artwork tile grid and the Commissions pivot shows the cover, price cards, extras and terms.
- Confirm CommandBar controls use the SVG files in `assets/icons/` (grid, list, apps, games, album, socials and arrow-up) on both direct page loads and SPA transitions.
- Verify local icon assets render in the dark theme and remain visible in the light theme.
