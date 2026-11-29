import { escapeHTML, assetUrl } from "./components.js";

const FALLBACK_ICONS = {
  app: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>',
  game: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8h8l5 4-5 4H8l-5-4z"/></svg>'
};

/** Return the standard fallback mark for an application or game. */
export function renderProjectFallbackIcon(type = "app") {
  return FALLBACK_ICONS[type] || FALLBACK_ICONS.app;
}

/** Render a short list of non-interactive metadata chips. */
export function renderMetaChips(values = [], limit = 3) {
  return values.slice(0, limit)
    .map((value) => `<span class="meta-chip">${escapeHTML(value)}</span>`)
    .join("");
}


/** Render the shared, viewer-enabled screenshot gallery used by app and game details. */
export function renderScreenshotGallery(screenshots = [], projectName, root = "./") {
  return screenshots.map((source, index) => {
    const caption = `${projectName} screenshot ${index + 1}`;
    const imageUrl = escapeHTML(assetUrl(root, source));
    const safeCaption = escapeHTML(caption);
    return `<figure class="app-screenshot screenshot-item"><button class="image-viewer-trigger" type="button" aria-label="${safeCaption}"><img src="${imageUrl}" alt="${safeCaption}" loading="lazy"></button></figure>`;
  }).join("");
}
