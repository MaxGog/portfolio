import { escapeHTML, localized, assetUrl } from "./components.js";
import { fetchJSON } from "./data.js";

function currentLanguage() {
  return document.documentElement.lang === "ru" ? "ru" : "en";
}

export function renderArtworkTile(item, root, language, { authorOnly = false, size: sizeOverride } = {}) {
  // Artwork titles and descriptions are intentionally language-independent.
  const title = typeof item.title === "string" ? item.title : "";
  const description = typeof item.description === "string" ? item.description : "";
  const author = typeof item.author === "string" ? item.author : "";
  const image = item.image ? assetUrl(root, item.image) : "";
  const size = ["large", "wide", "tall", "square"].includes(sizeOverride)
    ? sizeOverride
    : ["large", "wide", "tall", "square"].includes(item.size) ? item.size : "square";
  const links = Array.isArray(item.links) ? item.links : [];
  const imageAlt = title || (authorOnly && author ? `Artwork by ${author}` : "Artwork");
  const viewerAttributes = `data-artwork-viewer data-artwork-title="${escapeHTML(title)}" data-artwork-description="${escapeHTML(description)}" data-artwork-links="${escapeHTML(JSON.stringify(links))}"${authorOnly ? ` data-artwork-author-only data-artwork-author="${escapeHTML(author)}"` : ""}`;
  const content = `${image ? `<img class="artwork-tile-image" src="${escapeHTML(image)}" alt="${escapeHTML(imageAlt)}" loading="lazy">` : ""}
    <span class="artwork-tile-shade"></span>
    ${title || description ? `<span class="artwork-tile-copy">${title ? `<strong>${escapeHTML(title)}</strong>` : ""}${description ? `<small>${escapeHTML(description)}</small>` : ""}</span>` : ""}
    <span class="artwork-tile-open" aria-hidden="true">↗</span>`;
  // The whole tile opens the detailed viewer; publication links live in its side panel.
  const classes = `artwork-live-tile tile-${size}${authorOnly ? " fursona-artwork-tile" : ""}`;
  return `<button class="${classes}" type="button" data-artwork-id="${escapeHTML(item.id)}" ${viewerAttributes}>${content}</button>`;
}

function renderCommissions(data, root, language) {
  const cover = document.querySelector("[data-commission-cover]");
  const content = document.querySelector("[data-commission-content]");
  if (!cover || !content) return;

  if (data.coverImage) {
    cover.style.backgroundImage = `linear-gradient(90deg, rgba(0,0,0,.78), rgba(0,0,0,.18)), url("${assetUrl(root, data.coverImage).replace(/"/g, "%22")}")`;
    cover.classList.add("has-cover-image");
  }

  const intro = localized(data.intro, language, "");
  const services = (data.services || []).map((service) => {
    const title = localized(service.title, language, service.id);
    const extras = (service.extras || []).map((extra) =>
      `<li><span>${escapeHTML(localized(extra.label, language, ""))}</span><strong>${escapeHTML(extra.price)}</strong></li>`
    ).join("");
    return `<article class="commission-card">
      <div class="commission-card-heading"><div><h3>${escapeHTML(title)}</h3><span>${escapeHTML(localized(service.priceNote, language, ""))}</span></div><strong class="commission-price">${escapeHTML(service.price)}</strong></div>
      ${extras ? `<ul class="commission-extras">${extras}</ul>` : ""}
      <a class="button button-primary" href="${escapeHTML(service.url || data.hipolinkUrl)}" target="_blank" rel="noopener noreferrer">${language === "ru" ? "Посмотреть услугу и заказать" : "View service & request"} <span aria-hidden="true">↗</span></a>
    </article>`;
  }).join("");

  const notes = localized(data.notes, language, []);
  const noteList = Array.isArray(notes) ? notes.map((note) => `<li>${escapeHTML(note)}</li>`).join("") : "";
  content.innerHTML = `${intro ? `<p class="commission-intro">${escapeHTML(intro)}</p>` : ""}
    <div class="commission-grid">${services}</div>
    ${noteList ? `<section class="commission-terms"><h3>${language === "ru" ? "Важно перед заказом" : "Before you order"}</h3><ul>${noteList}</ul></section>` : ""}
    <a class="commission-all-link" href="${escapeHTML(data.hipolinkUrl)}" target="_blank" rel="noopener noreferrer">${language === "ru" ? "Все услуги на Hipolink" : "All services on Hipolink"} ↗</a>`;
}

export async function initArtworkPage(root, { signal } = {}) {
  const grid = document.querySelector("[data-artwork-tiles]");
  const commissionContent = document.querySelector("[data-commission-content]");
  if (!grid && !commissionContent) return;

  let artworkData;
  let commissionData;
  let rotationIndex = 0;
  let visibleItems = [];
  let rotationTimer;

  const renderTiles = () => {
    if (!grid || !artworkData) return;
    const language = currentLanguage();
    visibleItems = (artworkData.items || [])
      .filter((item) => item.image);
    if (!visibleItems.length) {
      grid.removeAttribute("data-tile-count");
      grid.innerHTML = "";
      return;
    }
    const requestedCount = Math.floor(Number(artworkData.visibleTiles) || 6);
    const count = Math.min(6, Math.max(1, requestedCount), visibleItems.length);
    const tileSizes = {
      1: ["large"],
      2: ["large", "large"],
      3: ["large", "tall", "tall"],
      4: ["wide", "wide", "wide", "wide"],
      5: ["large", "square", "square", "square", "square"],
      6: ["large", "large", "square", "square", "square", "square"]
    }[count];
    const selected = visibleItems.slice(0, count);
    grid.dataset.tileCount = String(count);
    grid.innerHTML = selected.map((item, index) =>
      renderArtworkTile(item, root, language, { size: tileSizes[index] })
    ).join("");
  };

  const rotateOneTile = () => {
    if (!grid || visibleItems.length <= 6) return;
    const tiles = [...grid.querySelectorAll(".artwork-live-tile")];
    if (!tiles.length) return;
    const tileIndex = rotationIndex % tiles.length;
    const currentIds = new Set(tiles.map((tile) => tile.dataset.artworkId).filter(Boolean));
    const next = visibleItems.find((item) => !currentIds.has(item.id));
    if (!next) return;
    const old = tiles[tileIndex];
    const replacement = document.createElement("div");
    const size = ["large", "wide", "tall", "square"]
      .find((tileSize) => old.classList.contains(`tile-${tileSize}`)) || "square";
    replacement.innerHTML = renderArtworkTile(next, root, currentLanguage(), {
      size
    });
    const node = replacement.firstElementChild;
    node.classList.add("is-refreshing");
    old.replaceWith(node);
    rotationIndex = (rotationIndex + 1) % tiles.length;
  };

  signal?.addEventListener("abort", () => window.clearInterval(rotationTimer), { once: true });

  try {
    if (grid) {
      artworkData = await fetchJSON(`${root}data/artworks.json`, { signal });
      if (signal?.aborted) return;
      renderTiles();
      const interval = Math.max(2500, Number(artworkData.rotationInterval) || 6500);
      if (visibleItems.length > 6) rotationTimer = window.setInterval(rotateOneTile, interval);
    }
    if (commissionContent) {
      commissionData = await fetchJSON(`${root}data/commissions.json`, { signal });
      if (signal?.aborted) return;
      renderCommissions(commissionData, root, currentLanguage());
    }
    document.addEventListener("languagechange", () => {
      renderTiles();
      if (commissionData) renderCommissions(commissionData, root, currentLanguage());
    }, signal ? { signal } : undefined);
  } catch (error) {
    if (signal?.aborted) return;
    console.error("Artwork page content could not be loaded:", error);
    if (grid) grid.innerHTML = `<div class="error-state">Unable to load artwork data.</div>`;
    if (commissionContent) commissionContent.innerHTML = `<div class="error-state">Unable to load commission information.</div>`;
  }
}
