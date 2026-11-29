# Max Upshur — UWP 2015 Design System

This project uses a visual language inspired by Windows 10 desktop UWP applications from 2015–2016. The goal is to make the portfolio feel like a cohesive application shell rather than a conventional marketing website.

## Visual principles

- **Segoe UI typography:** restrained hierarchy, light-weight page titles, readable body text.
- **Flat surfaces:** square corners, no glass, no Mica/Acrylic, no gradients used as decoration, and no floating-card shadows.
- **Windows accent blue:** `#0078D7` is reserved for selected states, primary actions, focus indicators, and selected tile surfaces.
- **NavigationView:** a fixed expanded pane with a compact icon rail on desktop and an overlay pane on smaller screens.
- **CommandBar:** a contextual row of actions directly below the title bar, fixed to the shared 48px control-row height.
- **Pivot:** horizontally scrollable text tabs with a short blue selection indicator, using the same 48px control-row height as the CommandBar.
- **Responsive layout:** preserve the app-shell metaphor while adapting the content grid for tablet and mobile widths.

## CSS architecture

Styles are separated by responsibility and loaded in this order from every page:

| File | Responsibility |
| --- | --- |
| `variables.css` | Design tokens, theme palettes, compatibility aliases |
| `base.css` | Reset, typography, focus and accessibility defaults |
| `layout.css` | App shell, NavigationView, title bar, footer |
| `components.css` | Buttons, home tiles, catalog cards, details, social cards |
| `pages.css` | Small page-specific composition adjustments |
| `responsive.css` | Tablet, mobile and reduced-motion behavior |
| `uwp.css` | NavigationView interaction refinements, CommandBar and Pivot |

The existing HTML class names and JavaScript contracts are intentionally retained. This keeps the static-site architecture and GitHub Pages deployment intact.

## Core tokens

- Accent: `--uwp-accent`
- Workspace: `--uwp-workspace`
- Navigation pane: `--uwp-nav`
- Main surface: `--uwp-panel`
- Divider: `--uwp-border`
- Primary text: `--uwp-text`
- Secondary text: `--uwp-text-muted`
- Expanded NavigationView: `260px`
- Compact NavigationView: `48px`
- Title bar: `40px`
- CommandBar and Pivot: shared control-row height `48px` (`--uwp-commandbar-height` / `--uwp-pivot-height`); CommandBar search field is vertically centered at `36px` and cannot expand the row

A light palette is available by setting `data-theme="light"` on the root `<html>` element. The default palette remains dark.

## Component behavior

### NavigationView
- Toggle is located inside the pane header.
- Expanded and compact states are persisted by `js/navigation.js`.
- On mobile, the pane becomes an overlay with a backdrop and Escape-to-close behavior.
- The active page is indicated by a 3px accent marker and a selected surface.

### CommandBar
- Page-specific actions are rendered by `js/command-bar.js`.
- Catalogue pages provide search, grid/list switching and refresh.
- The existing search input is moved into the CommandBar; filtering remains owned by `js/content-renderer.js`.

### Pivot
- Applications and Games filter by project status.
- Artworks filters the external gallery cards.
- Arrow keys, Home and End support keyboard navigation.

## Design constraints

Avoid adding:
- Mica, Acrylic or backdrop blur.
- Rounded pill controls or oversized rounded cards.
- Floating shadows and decorative gradients.
- Large marketing-style hero illustrations.
- Modern glassmorphism patterns.

Prefer flat color blocks, clear alignment, compact controls, thin separators and direct interaction feedback.


### Navigation View refinement — Windows 10 (2015)

The application title and hamburger button live in the full-width app header. The Navigation Pane contains navigation destinations and footer utilities only. On desktop it supports an expanded pane and a 48px compact icon rail; on narrow screens it opens as a modal side pane below the app header. The pane uses flat surfaces, 48px menu rows, a narrow accent selection bar, and no card-like branding block.


## Image galleries

App and game screenshots retain their intrinsic proportions in a responsive CSS grid. Landscape images receive a wider span while portrait and square images use a standard cell. Selecting a thumbnail opens a full-screen, darkened native dialog with a contained image; the viewer can be closed with Escape or its close control.

Interface icons are sourced from the SVG files in `assets/icons/` and referenced as image assets so their supplied artwork remains consistent across NavigationView, CommandBar and home feature tiles.
