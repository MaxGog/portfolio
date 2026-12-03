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


const STORE_ASSETS = {
  android: "google-play-store",
  googlePlay: "google-play-store",
  windows: "microsoft-store",
  windowsStore: "microsoft-store",
  rustore: "rustore",
  ios: "app-store",
  macos: "app-store",
  itch: "itch",
  gamejolt: "gamejolt"
};

const STORE_LABEL_KEYS = {
  android: "googlePlay",
  googlePlay: "googlePlay",
  windows: "microsoftStore",
  windowsStore: "microsoftStore",
  rustore: "ruStore",
  ios: "appStore",
  macos: "macOSDownload",
  source: "sourceCode",
  website: "officialWebsite",
  download: "download",
  store: "storePage",
  itch: "itchIo",
  gamejolt: "gameJolt"
};

/** Render a consistent external destination action using a local brand asset. */
export function renderStoreAction(key, url, dictionary, root, { compact = false } = {}) {
  const labels = dictionary.common || {};
  const labelKey = STORE_LABEL_KEYS[key];
  const label = labels[labelKey] || ({
    rustore: "RuStore", itch: "itch.io", gamejolt: "Game Jolt",
    source: "Source code", website: "Official website", download: "Download", store: "Store page"
  })[key] || key;
  const asset = STORE_ASSETS[key];
  const mark = asset
    ? `<img src="${escapeHTML(assetUrl(root, `assets/icons/stores/${asset}.svg`))}" alt="" loading="lazy">`
    : `<span class="store-button-generic" aria-hidden="true">↗</span>`;
  const safeUrl = escapeHTML(url);
  if (!asset) {
    return `<a class="button button-secondary" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)} <span aria-hidden="true">↗</span></a>`;
  }
  if (compact) {
    return `<a class="button button-secondary" href="${safeUrl}" target="_blank" rel="noopener noreferrer">${mark}${escapeHTML(label)} ↗</a>`;
  }
  return `<a class="store-button store-button-primary" href="${safeUrl}" target="_blank" rel="noopener noreferrer">
    <span class="store-button-mark" aria-hidden="true">${mark}</span>
    <span><small>${escapeHTML(labels.getItFrom || "AVAILABLE AT")}</small><strong>${escapeHTML(label)}</strong></span>
    <span class="store-button-arrow" aria-hidden="true">↗</span>
  </a>`;
}

/** Shared project detail hero for both applications and games. */
export function renderProjectHero({ name, category, summary, image, platforms, actions, dictionary, isApp, role = "", collaboration = "", featuredLogo = false, backdropScreenshots = [], root = "./" }) {
  const common = dictionary.common || {};
  const heading = `<p class="eyebrow">${escapeHTML(category)}</p>
    <h1 class="detail-title">${escapeHTML(name)}</h1>
    ${isApp ? `<p class="app-store-publisher">${escapeHTML(common.byDeveloper || "Developed by")} <strong>Max Upshur</strong></p>` : ""}
    <p class="detail-summary">${escapeHTML(summary)}</p>
    ${role ? `<p class="project-role"><strong>${escapeHTML(role)}</strong> · LumionSoft</p>` : ""}
    ${collaboration ? `<p class="project-collaboration">${escapeHTML(collaboration)}</p>` : ""}
    <div class="app-store-platforms">${(platforms || []).map((platform) => `<span class="meta-chip">${escapeHTML(platform)}</span>`).join("")}</div>`;
  if (featuredLogo) {
    const tiles = backdropScreenshots.slice(0, 6).map((source, index) => `<div class="psychopunk-live-tile tile-${index + 1}"><img src="${escapeHTML(assetUrl(root, source))}" alt="" loading="lazy"></div>`).join("");
    return `<section class="app-store-hero project-detail-hero psychopunk-detail-hero">
      <div class="psychopunk-live-wall" aria-hidden="true">${tiles}</div>
      <div class="psychopunk-store-content">
        <div class="psychopunk-store-logo">${image}</div>
        <div class="psychopunk-store-copy">${heading}</div>
        <div class="app-store-actions">${actions}</div>
      </div>
    </section>`;
  }
  return `<section class="app-store-hero project-detail-hero">
    <div class="app-store-identity"><div class="detail-icon">${image}</div><div class="app-store-heading">${heading}</div></div>
    <div class="app-store-actions">${actions}</div>
  </section>`;
}

/** Shared description and facts layout for project details. */
export function renderProjectOverview({ description, facts, dictionary }) {
  const common = dictionary.common || {};
  const paragraphs = String(description || "").split(/\n{2,}/).map((paragraph) =>
    `<p>${escapeHTML(paragraph).replace(/\n/g, "<br>")}</p>`).join("");
  return `<section class="app-store-body-grid">
    <article class="app-store-section app-description">
      <div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(common.overviewKicker || "OVERVIEW")}</p><h2>${escapeHTML(common.aboutProject || "About this project")}</h2></div>
      ${paragraphs}
    </article>
    <aside class="app-store-section app-facts"><h2>${escapeHTML(common.details || "Details")}</h2>
      <dl>${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl>
    </aside>
  </section>`;
}
