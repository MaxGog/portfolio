# Contributing

This is a personal portfolio repository. Contributions should preserve its visual identity, architecture and content ownership rules.

## Before changing code

1. Read `README.md`.
2. Read `docs/ARCHITECTURE.md`.
3. Read the relevant sections of `docs/DESIGN_SYSTEM.md` and `docs/CONTENT_MODEL.md`.
4. Check whether a shared component or existing module already solves the problem.

## Change rules

- Keep changes focused.
- Do not add a framework or dependency without discussing the reason.
- Keep catalogue content in JSON.
- Keep English and Russian UI translations synchronized.
- Do not add unlicensed assets or artwork.
- Do not commit secrets, local environment files or personal data.
- Update documentation when changing a contract or repository workflow.

## Pull request checklist

- [ ] The change has a clear purpose.
- [ ] Existing pages still work.
- [ ] Desktop and mobile layouts were checked.
- [ ] Keyboard focus and semantic markup were considered.
- [ ] Both languages were updated where needed.
- [ ] JSON is valid.
- [ ] GitHub Pages relative paths were checked.
- [ ] Documentation was updated if needed.

## Adding or changing routes

The shared shell is persistent during in-app navigation. Add the page's real HTML document under `pages/`, register it in `js/router.js`, and mount any page-specific behavior in `renderPage()` in `js/app.js`. Page modules that register document/window listeners or timers must use the supplied `AbortSignal` and clean up timers on abort. Do not copy the header, navigation or footer into the page content fragment; the route document should expose the standard shell outlets and its page-specific `#main-content`.

Before submitting changes, run `npm run check` and manually verify direct loading, browser refresh, in-app navigation, Back/Forward, and detail URLs with query strings.
