import { escapeHTML, localized, assetUrl } from "./components.js";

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

async function loadJSON(url) {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  return response.json();
}

function projectCard(item, kind, language, dictionary, root) {
  const name = localized(item.name, language, item.id);
  const summary = localized(item.summary, language, "");
  const imagePath = item.icon || item.cover;
  const image = imagePath
    ? `<img src="${escapeHTML(assetUrl(root, imagePath))}" alt="" loading="lazy">`
    : `<span class="project-fallback-icon" aria-hidden="true">${kind === "apps"
      ? '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M8 8h8l5 4-5 4H8l-5-4z"/></svg>'}</span>`;
  const tags = (item.platforms || item.genre || []).slice(0, 3)
    .map((tag) => `<span class="meta-chip">${escapeHTML(tag)}</span>`).join("");
  const detailPage = kind === "apps" ? "app-details.html" : "game-details.html";
  const action = dictionary.common?.viewDetails || "View details";
  return `<a class="project-card" data-project-status="${escapeHTML(item.status || "unknown")}" href="${detailPage}?id=${encodeURIComponent(item.id)}">
    <div class="project-card-top">
      <div class="project-icon">${image}</div>
      <div><span class="status-label">${escapeHTML(statusLabel(item.status, dictionary))}</span><h2>${escapeHTML(name)}</h2></div>
    </div>
    <p class="project-card-summary">${escapeHTML(summary)}</p>
    <div class="project-meta">${tags}</div>
    <div class="project-card-action"><span>${escapeHTML(action)}</span><span aria-hidden="true">→</span></div>
  </a>`;
}

export async function initCatalogs(root, languageState, { signal } = {}) {
  const catalogElements = document.querySelectorAll("[data-catalog]");
  const socialElement = document.querySelector("[data-socials]");
  const detailElements = document.querySelectorAll("[data-detail]");
  // Detail pages do not contain catalogue or social containers. They still
  // need this module to run so the selected app/game can be rendered.
  if (!catalogElements.length && !socialElement && !detailElements.length) return;

  const datasets = {};
  async function renderCatalog(element) {
    const kind = element.dataset.catalog;
    try {
      if (!datasets[kind]) datasets[kind] = await loadJSON(`${root}data/${kind}.json`);
      const state = languageState();
      const items = (datasets[kind].items || []).slice().sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      const query = document.querySelector(`[data-catalog-search="${kind}"]`)?.value.trim().toLowerCase() || "";
      const pivotFilter = element.dataset.pivotFilter || "all";
      const filtered = items.filter((item) => {
        const name = localized(item.name, state.language, item.id).toLowerCase();
        const summary = localized(item.summary, state.language, "").toLowerCase();
        const matchesQuery = `${name} ${summary} ${(item.platforms || []).join(" ")}`.toLowerCase().includes(query);
        const matchesStatus = pivotFilter === "all" || (item.status || "unknown") === pivotFilter;
        return matchesQuery && matchesStatus;
      });
      element.innerHTML = filtered.length
        ? filtered.map((item) => projectCard(item, kind, state.language, state.dictionary, root)).join("")
        : `<div class="empty-state">${escapeHTML(state.dictionary.common?.noProjects || "No projects found.")}</div>`;
    } catch (error) {
      console.error(error);
      element.innerHTML = `<div class="error-state">Unable to load this catalogue. Please try again later.</div>`;
    }
  }

  async function renderSocials() {
    try {
      const data = await loadJSON(`${root}data/socials.json`);
      const state = languageState();
      const categoryOrder = ["social", "community", "video", "art"];
      const items = (data.items || []).slice().sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
      const groups = categoryOrder.map((category) => {
        const groupItems = items.filter((item) => (item.category || "social") === category);
        if (!groupItems.length) return "";
        const title = state.dictionary.socialCategories?.[category] || category;
        const cards = groupItems.map((item) => {
          const description = localized(item.description, state.language, "");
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
      console.error(error);
      socialElement.innerHTML = `<div class="error-state">Unable to load social links.</div>`;
    }
  }

  async function renderDetail(element) {
    const kind = element.dataset.detail;
    const isApp = kind === "app";
    const dataFile = isApp ? "apps.json" : "games.json";
    const backFile = isApp ? "apps.html" : "games.html";
    const state = languageState();
    const id = new URLSearchParams(location.search).get("id");
    try {
      if (!id) throw new Error("Missing project ID");
      const data = await loadJSON(`${root}data/${dataFile}`);
      const item = (data.items || []).find((entry) => entry.id === id);
      if (!item) throw new Error("Project not found");

      const name = localized(item.name, state.language, item.id);
      const summary = localized(item.summary, state.language, "");
      const description = localized(item.description, state.language, summary);
      const category = localized(item.category, state.language, isApp ? "Application" : "Game project");
      const imagePath = item.icon || item.cover;
      const image = imagePath
        ? `<img src="${escapeHTML(assetUrl(root, imagePath))}" alt="${escapeHTML(name)} app icon">`
        : (isApp
          ? '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>'
          : '<svg viewBox="0 0 24 24"><path d="M8 8h8l5 4-5 4H8l-5-4z"/></svg>');

      const links = item.links || {};
      const storeLabels = {
        android: state.dictionary.common?.googlePlay || "Google Play",
        rustore: "RuStore",
        windows: state.dictionary.common?.microsoftStore || "Microsoft Store",
        macos: state.dictionary.common?.macOSDownload || "Download for macOS",
        ios: "App Store",
        source: state.dictionary.common?.sourceCode || "Source code",
        website: state.dictionary.common?.officialWebsite || "Official website",
        download: state.dictionary.common?.download || "Download",
        store: state.dictionary.common?.storePage || "Store page"
      };
      const storeKeys = isApp
        ? (item.storeOrder || ["android", "rustore", "windows", "macos", "ios"])
        : ["download", "store"];
      const storeActions = storeKeys.filter((key) => links[key]).map((key) =>
        `<a class="store-button store-button-primary" href="${escapeHTML(links[key])}" target="_blank" rel="noopener noreferrer">
          <span class="store-button-mark store-button-mark-${key}" aria-hidden="true">${({
            android: '<svg viewBox="0 0 24 24"><path d="M4.2 2.8 15.1 12 4.2 21.2c-.5-.3-.8-.8-.8-1.5V4.3c0-.7.3-1.2.8-1.5Z" fill="currentColor"/><path d="m16.2 13 3.2 2.7-12.1 6.1L16.2 13Z" fill="currentColor" opacity=".78"/><path d="m7.3 2.2 12.1 6.1L16.2 11 7.3 2.2Z" fill="currentColor" opacity=".88"/></svg>',
            windows: '<svg viewBox="0 0 24 24"><path d="M2 4.8 10.5 3.6v7.8H2V4.8Zm10-1.4L22 2v9.4H12V3.4ZM2 12.8h8.5v7.8L2 19.4v-6.6Zm10 0h10V22l-10-1.4v-7.8Z" fill="currentColor"/></svg>',
            rustore: '<svg viewBox="0 0 24 24"><path d="M5 3h8.2c4.1 0 6.7 2.2 6.7 5.8 0 2.5-1.3 4.3-3.6 5.2L20 21h-5l-3.2-6.1H9.4V21H5V3Zm4.4 3.8v4.4h3.5c1.7 0 2.6-.8 2.6-2.2s-.9-2.2-2.6-2.2H9.4Z" fill="currentColor"/></svg>',
            ios: '<svg viewBox="0 0 24 24"><path d="M12.1 7.3 7.3 16h2.5l2.3-4.2 2.3 4.2h2.5l-4.8-8.7ZM9.7 4.2l1.2-2.1M14.3 4.2l-1.2-2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M4 19h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
            macos: '<svg viewBox="0 0 24 24"><path d="M12.2 6.1c1.1 0 2.1-.6 2.8-1.4.7-.8 1.1-1.8 1-2.7-1 .1-2.1.7-2.8 1.5-.6.7-1.1 1.7-1 2.6Zm6.3 10.1c-.4 1-1 2-1.7 2.9-.9 1.1-1.8 2.2-3.1 2.2-1.1 0-1.5-.7-2.9-.7s-1.8.7-2.9.7c-1.2 0-2.2-1.2-3-2.2-2.3-3.1-2.6-6.8-1.1-8.9 1.1-1.5 2.8-2.3 4.4-2.3 1.2 0 2.2.8 2.9.8s1.8-.8 3.2-.8c1.3 0 2.8.7 3.8 1.9-3.3 1.8-2.8 6.2.4 7.4Z" fill="currentColor"/></svg>'
          })[key] || '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>'}</span>
          <span><small>${escapeHTML(state.dictionary.common?.getItFrom || "GET IT FROM")}</small><strong>${escapeHTML(storeLabels[key] || key)}</strong></span>
          <span class="store-button-arrow" aria-hidden="true">↗</span>
        </a>`
      ).join("");
      const secondaryKeys = ["source", "website"].filter((key) => links[key]);
      const secondaryActions = secondaryKeys.map((key) =>
        `<a class="button button-secondary" href="${escapeHTML(links[key])}" target="_blank" rel="noopener noreferrer">${escapeHTML(storeLabels[key])} ↗</a>`
      ).join("");

      const facts = [
        [state.dictionary.common?.platforms || "Platforms", (item.platforms || []).join(", ")],
        [state.dictionary.common?.technologies || "Technologies", (item.technologies || []).join(", ")],
        [state.dictionary.common?.category || "Category", category],
        [state.dictionary.common?.status || "Status", statusLabel(item.status, state.dictionary)]
      ].filter(([, value]) => value);

      if (!isApp) {
        const gameActions = ["source", "download", "store", "website"].filter((key) => links[key]).map((key) =>
          `<a class="button ${key === "source" ? "button-primary" : "button-secondary"}" href="${escapeHTML(links[key])}" target="_blank" rel="noopener noreferrer">${escapeHTML(storeLabels[key] || key)} ↗</a>`
        ).join("");
        const gameScreenshots = (item.screenshots || []).map((src, index) =>
          `<figure class="app-screenshot screenshot-item"><button class="image-viewer-trigger" type="button" aria-label="${escapeHTML(name)} screenshot ${index + 1}"><img src="${escapeHTML(assetUrl(root, src))}" alt="${escapeHTML(name)} screenshot ${index + 1}" loading="lazy"></button></figure>`
        ).join("");
        element.innerHTML = `
          <a class="detail-back" href="${backFile}">← ${escapeHTML(state.dictionary.common?.backToCatalog || "Back to catalogue")}</a>
          <section class="detail-hero"><div class="detail-icon">${image}</div>
            <div><p class="eyebrow">GAME PROJECT</p><h1 class="detail-title">${escapeHTML(name)}</h1>
              <p class="detail-summary">${escapeHTML(summary)}</p><div class="detail-actions">${gameActions || `<span class="meta-chip">Links coming soon</span>`}</div>
            </div>
          </section>
          <section class="detail-content-grid">
            <article class="detail-description"><h2>${escapeHTML(state.dictionary.common?.aboutProject || "About this project")}</h2><p>${escapeHTML(description)}</p></article>
            <aside class="detail-facts"><h2>${escapeHTML(state.dictionary.common?.details || "Details")}</h2><dl>${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl></aside>
          </section>
          ${gameScreenshots ? `<section class="section-block"><h2>${escapeHTML(state.dictionary.common?.screenshots || "Screenshots")}</h2><div class="screenshot-grid">${gameScreenshots}</div></section>` : ""}
        `;
        return;
      }

      const features = (item.features || []).map((feature) => {
        const value = localized(feature, state.language, "");
        return value ? `<li><span class="app-feature-check" aria-hidden="true">✓</span><span>${escapeHTML(value)}</span></li>` : "";
      }).join("");

      const paragraphs = String(description).split(/\n{2,}/).map((paragraph) =>
        `<p>${escapeHTML(paragraph).replace(/\n/g, "<br>")}</p>`
      ).join("");

      const screenshots = (item.screenshots || []).map((src, index) =>
        `<figure class="app-screenshot screenshot-item"><button class="image-viewer-trigger" type="button" aria-label="${escapeHTML(name)} screenshot ${index + 1}"><img src="${escapeHTML(assetUrl(root, src))}" alt="${escapeHTML(name)} screenshot ${index + 1}" loading="lazy"></button></figure>`
      ).join("");

      element.innerHTML = `
        <a class="detail-back" href="${backFile}">← ${escapeHTML(state.dictionary.common?.backToCatalog || "Back to catalogue")}</a>
        <section class="app-store-hero">
          <div class="app-store-identity">
            <div class="detail-icon">${image}</div>
            <div class="app-store-heading">
              <p class="eyebrow">${escapeHTML(category)}</p>
              <h1 class="detail-title">${escapeHTML(name)}</h1>
              <p class="app-store-publisher">${escapeHTML(state.dictionary.common?.byDeveloper || "Developed by")} <strong>Max Upshur</strong></p>
              <p class="detail-summary">${escapeHTML(summary)}</p>
              <div class="app-store-platforms">${(item.platforms || []).map((platform) => `<span class="meta-chip">${escapeHTML(platform)}</span>`).join("")}</div>
            </div>
          </div>
          <div class="app-store-actions">
            ${storeActions || `<span class="app-store-unavailable">${escapeHTML(localized(item.availabilityNote, state.language, state.dictionary.common?.noStoreLinks || "Store links are not available yet."))}</span>`}
            ${secondaryActions ? `<div class="app-store-secondary">${secondaryActions}</div>` : ""}
          </div>
        </section>

        ${features ? `<section class="app-store-section app-features-section">
          <div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(state.dictionary.common?.highlightsKicker || "WHAT YOU CAN DO")}</p><h2>${escapeHTML(state.dictionary.common?.keyFeatures || "Key features")}</h2></div>
          <ul class="app-feature-list">${features}</ul>
        </section>` : ""}

        <section class="app-store-body-grid">
          <article class="app-store-section app-description">
            <div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(state.dictionary.common?.overviewKicker || "OVERVIEW")}</p><h2>${escapeHTML(state.dictionary.common?.aboutProject || "About this app")}</h2></div>
            ${paragraphs}
          </article>
          <aside class="app-store-section app-facts">
            <h2>${escapeHTML(state.dictionary.common?.details || "Details")}</h2>
            <dl>${facts.map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl>
          </aside>
        </section>
        ${screenshots ? `<section class="app-store-section app-screenshots"><div class="app-store-section-heading"><p class="eyebrow">${escapeHTML(state.dictionary.common?.visualTour || "TAKE A CLOSER LOOK")}</p><h2>${escapeHTML(state.dictionary.common?.screenshots || "Screenshots")}</h2></div><div class="screenshot-grid">${screenshots}</div></section>` : ""}
      `;
    } catch (error) {
      element.innerHTML = `<div class="error-state"><h2>${escapeHTML(state.dictionary.common?.projectNotFound || "Project not found")}</h2><p>${escapeHTML(error.message)}</p><a class="button button-primary" href="${backFile}">${escapeHTML(state.dictionary.common?.backToCatalog || "Back to catalogue")}</a></div>`;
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
