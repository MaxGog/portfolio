import { escapeHTML, localized, assetUrl } from "./components.js";
import { fetchJSON } from "./data.js";
import {
  renderMetaChips, renderProjectFallbackIcon, renderScreenshotGallery,
  renderStoreAction, renderProjectHero, renderProjectOverview
} from "./ui-components.js";

const statusKeys = {
  "in-development": "status.inDevelopment",
  released: "status.released",
  archived: "status.archived",
  prototype: "status.prototype"
};

function statusLabel(status, dictionary) {
  const key = statusKeys[status];
  return key ? key.split(".").reduce((value, part) => value?.[part], dictionary) || status : status || "";
}

export function renderProjectCard(item, catalogType, language, dictionary, root, fallbackLocales = ["en"]) {
  const name = localized(item.name, language, item.id, fallbackLocales);
  const summary = localized(item.summary, language, "", fallbackLocales);
  const imagePath = item.icon || item.cover || item.logo;
  const image = imagePath
    ? `<img src="${escapeHTML(assetUrl(root, imagePath))}" alt="" loading="lazy">`
    : `<span class="project-fallback-icon">${renderProjectFallbackIcon(item.type === "game" ? "game" : "app")}</span>`;
  const typeLabel = item.type === "game"
    ? (language === "ru" ? "Игра" : "Game")
    : item.type === "university"
      ? (language === "ru" ? "Учебный проект" : "University project")
      : item.type === "utility"
        ? (language === "ru" ? "Утилита" : "Utility")
        : (language === "ru" ? "Мобильное приложение" : "Mobile app");
  const tags = renderMetaChips([typeLabel, ...(item.platforms || item.genre || [])]);
  const detailPage = "project-details.html";
  const action = dictionary.common?.viewDetails || "View details";
  const featuredClass = item.featured ? " is-featured" : "";
  return `<a class="project-card${featuredClass}" data-project-status="${escapeHTML(item.status || "unknown")}" href="${detailPage}?id=${encodeURIComponent(item.id)}">
    <div class="project-card-top">
      <div class="project-icon">${image}</div>
      <div><span class="status-label">${escapeHTML(statusLabel(item.status, dictionary))}</span><h2>${escapeHTML(name)}</h2></div>
    </div>
    <p class="project-card-summary">${escapeHTML(summary)}</p>
    <div class="project-meta">${tags}</div>
    <div class="project-card-action"><span>${escapeHTML(action)}</span><span aria-hidden="true">→</span></div>
  </a>`;
}

export async function initContentPages(root, languageState, { signal } = {}) {
  const catalogElements = document.querySelectorAll("[data-catalog]");
  const socialElement = document.querySelector("[data-socials]");
  const detailElements = document.querySelectorAll("[data-detail]");
  // Detail pages do not contain catalogue or social containers. They still
  // need this module to run so the selected app/game can be rendered.
  if (!catalogElements.length && !socialElement && !detailElements.length) return;

  const datasets = {};
  async function renderCatalog(element) {
    const catalogType = element.dataset.catalog;
    try {
      if (!datasets[catalogType]) datasets[catalogType] = await fetchJSON(`${root}data/${catalogType}.json`, { signal });
      const state = languageState();
      const items = (datasets[catalogType].items || []).slice().sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (a.order ?? 999) - (b.order ?? 999));
      const query = document.querySelector(`[data-catalog-search="${catalogType}"]`)?.value.trim().toLowerCase() || "";
      const pivotFilter = element.dataset.pivotFilter || "all";
      const typeFilter = element.dataset.typeFilter || "all";
      const filtered = items.filter((item) => {
        const name = localized(item.name, state.language, item.id, state.fallbackLocales).toLowerCase();
        const summary = localized(item.summary, state.language, "", state.fallbackLocales).toLowerCase();
        const matchesQuery = `${name} ${summary} ${(item.platforms || []).join(" ")} ${(item.genre || []).join(" ")}`.toLowerCase().includes(query);
        const matchesStatus = pivotFilter === "all" || (item.status || "unknown") === pivotFilter;
        const matchesType = typeFilter === "all" || item.type === typeFilter;
        return matchesQuery && matchesStatus && matchesType;
      });
      element.innerHTML = filtered.length
        ? filtered.map((item) => renderProjectCard(item, catalogType, state.language, state.dictionary, root, state.fallbackLocales)).join("")
        : `<div class="empty-state">${escapeHTML(state.dictionary.common?.noProjects || "No projects found.")}</div>`;
    } catch (error) {
      if (signal?.aborted) return;
      console.error(error);
      element.innerHTML = `<div class="error-state">Unable to load this catalogue. Please try again later.</div>`;
    }
  }

  async function renderSocials() {
    try {
      const data = await fetchJSON(`${root}data/socials.json`, { signal });
      const state = languageState();
      const categoryOrder = ["social", "community", "video", "art"];
      const items = (data.items || []).slice().sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      const groups = categoryOrder.map((category) => {
        const groupItems = items.filter((item) => (item.category || "social") === category);
        if (!groupItems.length) return "";
        const title = state.dictionary.socialCategories?.[category] || category;
        const cards = groupItems.map((item) => {
          const description = localized(item.description, state.language, "", state.fallbackLocales);
          const initial = escapeHTML(item.short || item.name.slice(0, 1));
          const icon = String(item.icon || item.id).replace(/[^a-z0-9-]/gi, "");
          const color = /^#[0-9a-f]{6}$/i.test(item.color || "") ? item.color : "#0078d7";
          return `<a class="social-card" style="--social-brand:${color}" data-social="${escapeHTML(item.id)}" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">
            <span class="social-icon" aria-hidden="true"><span class="social-fallback" hidden>${initial}</span><img src="https://cdn.simpleicons.org/${icon}/${color.slice(1)}" alt="" loading="lazy" onload="this.previousElementSibling.hidden=true" onerror="this.hidden=true;this.previousElementSibling.hidden=false"></span>
            <span class="social-copy"><strong>${escapeHTML(item.name)}</strong><small>${escapeHTML(description)}</small></span><span class="social-open" aria-hidden="true">↗</span>
          </a>`;
        }).join("");
        return `<section class="social-category" aria-label="${escapeHTML(title)}"><div class="social-category-heading"><h3>${escapeHTML(title)}</h3></div><div class="social-grid">${cards}</div></section>`;
      }).join("");
      socialElement.innerHTML = groups || `<div class="empty-state">${escapeHTML(state.dictionary.common?.noSocials || "No social links added yet.")}</div>`;
    } catch (error) {
      if (signal?.aborted) return;
      console.error(error);
      socialElement.innerHTML = `<div class="error-state">Unable to load social links.</div>`;
    }
  }

  async function renderDetail(element) {
    const kind = element.dataset.detail;
    const isApp = true;
    const dataFile = "projects.json";
    const backFile = "projects.html";
    const state = languageState();
    const common = state.dictionary.common || {};
    const id = new URLSearchParams(location.search).get("id");

    try {
      if (!id) throw new Error("Missing project ID");
      const data = await fetchJSON(`${root}data/${dataFile}`, { signal });
      const item = (data.items || []).find((entry) => entry.id === id);
      if (!item) throw new Error("Project not found");

      const name = localized(item.name, state.language, item.id, state.fallbackLocales);
      const summary = localized(item.summary, state.language, "", state.fallbackLocales);
      const description = localized(item.description, state.language, summary, state.fallbackLocales);
      const category = localized(item.category, state.language, item.type === "game" ? "Game" : item.type === "university" ? "University project" : item.type === "utility" ? "Utility" : "Mobile application", state.fallbackLocales);
      const imagePath = item.logo || item.icon || item.cover;
      const image = imagePath
        ? `<img src="${escapeHTML(assetUrl(root, imagePath))}" alt="${escapeHTML(name)}" loading="eager">`
        : `<span class="project-fallback-icon">${renderProjectFallbackIcon(isApp ? "app" : "game")}</span>`;

      const links = item.links || {};
      const orderedKeys = item.type === "game"
        ? ["download", "store", "android", "rustore", "windows", "gamejolt", "itch", "website", "source"]
        : (item.storeOrder || ["android", "rustore", "windows", "macos", "ios", "website", "source"]);
      const actions = orderedKeys.filter((key) => links[key])
        .map((key) => renderStoreAction(key, links[key], state.dictionary, root))
        .join("");
      const actionMarkup = actions || `<span class="app-store-unavailable">${escapeHTML(
        localized(item.availabilityNote, state.language, common.noStoreLinks || "Links are not available yet.", state.fallbackLocales)
      )}</span>`;

      const facts = [
        [common.platforms || "Platforms", (item.platforms || []).join(", ")],
        ...((item.technologies || []).length ? [[common.technologies || "Technologies", (item.technologies || []).join(", ")]] : []),
        [common.category || "Category", category],
        [common.status || "Status", statusLabel(item.status, state.dictionary)]
      ].filter(([, value]) => value);

      const features = (item.features || []).map((feature) => localized(
        feature, state.language, "", state.fallbackLocales
      )).filter(Boolean);
      const featureSection = features.length ? `
        <section class="app-store-section app-features-section">
          <div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(common.highlightsKicker || "HIGHLIGHTS")}</p>
            <h2>${escapeHTML(common.keyFeatures || "Key features")}</h2></div>
          <ul class="app-feature-list">${features.map((feature) =>
            `<li><span class="app-feature-check" aria-hidden="true">✓</span><span>${escapeHTML(feature)}</span></li>`
          ).join("")}</ul>
        </section>` : "";

      const screenshots = renderScreenshotGallery(item.screenshots || [], name, root);
      element.innerHTML = `
        <a class="detail-back" href="${backFile}">← ${escapeHTML(common.backToCatalog || "Back to catalogue")}</a>
        ${renderProjectHero({ name, category, summary, image, platforms: item.platforms, actions: actionMarkup, dictionary: state.dictionary, isApp: item.type === "mobile-app" || item.type === "utility", role: item.role ? localized(item.role, state.language, "", state.fallbackLocales) : "", collaboration: item.collaboration ? localized(item.collaboration, state.language, "", state.fallbackLocales) : "", featuredLogo: item.id === "psychopunk", backdropScreenshots: item.id === "psychopunk" ? (item.screenshots || []) : [], root })}
        ${featureSection}
        ${renderProjectOverview({ description, facts, dictionary: state.dictionary })}
        ${screenshots ? `<section class="app-store-section app-screenshots">
          <div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(common.visualTour || "TAKE A CLOSER LOOK")}</p>
            <h2>${escapeHTML(common.screenshots || "Screenshots")}</h2></div>
          <div class="screenshot-grid">${screenshots}</div>
        </section>` : ""}
      `;
    } catch (error) {
      if (signal?.aborted) return;
      element.innerHTML = `<div class="error-state"><h2>${escapeHTML(common.projectNotFound || "Project not found")}</h2>
        <p>${escapeHTML(error.message)}</p>
        <a class="button button-primary" href="${backFile}">${escapeHTML(common.backToCatalog || "Back to catalogue")}</a></div>`;
    }
  }

  async function renderAll() {
    await Promise.all([
      ...Array.from(catalogElements, renderCatalog),
      ...(socialElement ? [renderSocials()] : []),
      ...Array.from(detailElements, renderDetail)
    ]);
  }

  // Delegate from document: the search input is hosted by the persistent
  // CommandBar and may be moved/reused while #main-content is replaced.
  document.addEventListener("input", (event) => {
    const input = event.target.closest?.("[data-catalog-search]");
    if (!input) return;
    const target = document.querySelector(`[data-catalog="${input.dataset.catalogSearch}"]`);
    if (target) renderCatalog(target);
  }, signal ? { signal } : undefined);
  document.addEventListener("languagechange", renderAll, signal ? { signal } : undefined);
  document.addEventListener("catalogrefresh", renderAll, signal ? { signal } : undefined);
  document.addEventListener("catalogfilterchange", (event) => {
    const kind = event.detail?.kind;
    const target = kind ? document.querySelector(`[data-catalog="${kind}"]`) : null;
    if (target) renderCatalog(target);
  }, signal ? { signal } : undefined);
  await renderAll();
}
