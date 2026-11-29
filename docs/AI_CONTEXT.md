# AI Project Context — Max Upshur Portfolio

Use this document as the canonical context when asking an AI assistant to work on this repository.

## Project identity

- Product name: **Max Upshur**
- Descriptor: **Personal Portfolio & Creative Space**
- Repository: `portfolio`
- Hosting: GitHub Pages project site
- Expected URL: `https://maxgog.github.io/portfolio/`
- Architecture: dependency-free static website with a lightweight client-side SPA router and directly addressable HTML routes
- Languages: English and Russian
- Visual direction: Microsoft Modern UI / Windows 10 (2015), interpreted as a modern responsive website

## Purpose

Build a personal creative hub for Max Upshur, who presents creative work and software development projects.

The site contains:
1. Home showcase.
2. Artworks page linking to ArtStation, DeviantArt and Fur Affinity. Do not build a duplicate artwork hosting/gallery system unless explicitly requested later.
3. Applications catalogue with detail pages and links to source repositories or official stores.
4. Games catalogue with detail pages and links to repositories, downloads or stores.
5. Home page with an introduction and a social directory loaded from `data/socials.json`.
6. Social directory covering Carrd, Linktree, Instagram, Bluesky, X, VK, Tumblr, Telegram, TikTok, YouTube, ArtStation, Fur Affinity and DeviantArt.

## Technical constraints

- Use HTML5, CSS3 and vanilla JavaScript.
- Do not introduce React, Vue, Angular, a backend, database or build system without asking first and explaining the benefit.
- GitHub Pages must be able to host the result as static files.
- Catalogue content and translations belong in JSON.
- Keep the project modular but avoid unnecessary file fragmentation.
- Use relative paths compatible with the `/portfolio/` project-site prefix.
- Do not assume deployment at the domain root.
- Do not invent social URLs, project links, release statuses or product details.

## Design constraints

- Windows 10 UWP / Modern UI, circa 2015–2016.
- Flat dark surfaces, square corners, restrained typography and Windows accent blue `#0078D7`.
- No Mica, Acrylic, glassmorphism, decorative gradients or floating-card shadows.
- Classic NavigationView, contextual CommandBar and Pivot patterns; not a literal Windows desktop clone.
- Side navigation on desktop; responsive compact/drawer navigation on smaller screens.
- Consistent shared components and design tokens.
- Keyboard accessibility, visible focus, semantic HTML and reduced-motion support.

## Architecture rules

- Physical HTML pages live in `pages/`, except root `index.html` and `404.html`.
- Shared styles live in `css/`.
- Shared JavaScript modules live in `js/`.
- Images, icons and fonts live in `assets/`.
- Content data lives in `data/`.
- Architecture and workflow documentation live in `docs/`.
- Application and game detail pages are reusable templates selected by stable URL IDs.
- Never duplicate catalogue records in HTML.
- Keep English and Russian translation files structurally synchronized.

## Working agreement for AI assistants

Before editing:
1. Read `README.md`.
2. Read `docs/ARCHITECTURE.md`.
3. Read the relevant design, content-model and development documents.
4. Inspect the existing files before proposing replacements.
5. Preserve established naming, paths and module boundaries.

When implementing:
- State which files will be created or changed.
- Make the smallest coherent change.
- Do not silently rewrite unrelated files.
- Keep both locales updated when adding user-facing strings.
- Update documentation when architecture or data contracts change.
- Explain any new dependency and ask before adding one.
- Do not claim tests were run unless they were actually run.

When finishing:
- Summarize changed files.
- Give exact local test steps.
- Mention known limitations and any manual GitHub settings still required.
- Check links and paths against the GitHub Pages project-site base path.

## Current implementation state

The repository includes a static site with client-side SPA navigation, shared JavaScript modules, bilingual localization, JSON-driven catalogues, NavigationView, CommandBar and Pivot controls. The CSS design system is split by responsibility across `variables.css`, `base.css`, `layout.css`, `components.css`, `pages.css`, `responsive.css` and `uwp.css`.

The social directory is populated from the account links supplied by the site owner. The home page combines the introduction, live photo tiles and social directory. Application and game catalogues contain current project records; update them only with confirmed project details. Do not infer missing repository URLs, app store links, game titles or release statuses. Preserve the existing static-hosting and SPA architecture and module contracts when refining the UI.


### Navigation View refinement — Windows 10 (2015)

The application title and hamburger button live in the full-width app header. The Navigation Pane contains navigation destinations and footer utilities only. On desktop it supports an expanded pane and a 48px compact icon rail; on narrow screens it opens as a modal side pane below the app header. The pane uses flat surfaces, 48px menu rows, a narrow accent selection bar, and no card-like branding block.
