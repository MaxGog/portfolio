import { assetUrl, escapeHTML, localized } from "./components.js";
import { fetchJSON } from "./data.js";
import { createLiveTile } from "./live-tile.js";
import { renderArtworkTile } from "./artworks.js";

const currentLanguage = () => document.documentElement.lang === "ru" ? "ru" : "en";

export async function initFursonaPage(root = "./", { signal } = {}) {
  const grid = document.querySelector("[data-fursona-tiles]");
  const artworkGrid = document.querySelector("[data-fursona-artwork-tiles]");
  if (!grid && !artworkGrid) return;
  try {
    const [fursona, liveTiles, artworkData] = await Promise.all([
      fetchJSON(`${root}data/fursona.json`, { signal }),
      grid ? fetchJSON(`${root}data/photos.json`, { signal }) : Promise.resolve({ images: [] }),
      artworkGrid ? fetchJSON(`${root}data/fursona-artworks.json`, { signal }) : Promise.resolve({ items: [] })
    ]);
    if (signal?.aborted) return;
    const renderCopy = () => {
      const language = currentLanguage();
      const name = document.querySelector("[data-fursona-name]");
      const description = document.querySelector("[data-fursona-description]");
      const portrait = document.querySelector("[data-fursona-portrait]");
      const reference = document.querySelector("[data-fursona-reference]");
      if (name) name.textContent = localized(fursona.name, language, "Max Upsher");
      if (description) description.textContent = localized(fursona.description, language, "");
      if (portrait) {
        portrait.src = assetUrl(root, fursona.portraitImage);
        portrait.alt = localized(fursona.name, language, "Max Upsher");
      }
      if (reference) {
        reference.src = assetUrl(root, fursona.referenceImage);
        reference.alt = localized(fursona.referenceAlt, language, "");
      }
    };
    const images = [...new Set((liveTiles.images || []).filter((item) => typeof item === "string" && item.trim()))];
    const renderTiles = () => {
      if (!grid) return;
      const language = currentLanguage();
      const alt = language === "ru" ? "Фотография фурсьюта Макса Апшера" : "Photo of Max Upsher's fursuit";
      if (!images.length) {
        grid.innerHTML = `<p class="empty-state">${language === "ru" ? "Фотографии пока не добавлены." : "No photos have been added yet."}</p>`;
        return;
      }
      const sizes = ["large", "large", "square", "square", "square", "square"];
      const tiles = sizes.map((size, index) => {
        const path = images[index % images.length];
        const next = images[(index + 1) % images.length];
        return createLiveTile({
          images: [assetUrl(root, path), assetUrl(root, next)],
          alt: `${alt} ${index + 1}`,
          size,
          interval: liveTiles.interval || 6500,
          root: "",
          signal
        });
      });
      grid.replaceChildren(...tiles);
    };
    const renderArtworkTiles = () => {
      if (!artworkGrid) return;
      const items = (artworkData.items || []).filter((item) => item.image);
      if (!items.length) {
        artworkGrid.innerHTML = `<p class="empty-state">${currentLanguage() === "ru" ? "Арты для этой галереи ещё не добавлены." : "No artwork has been added to this gallery yet."}</p>`;
        return;
      }
      artworkGrid.classList.add("fursona-artwork-grid");
      artworkGrid.innerHTML = items.map((item) => renderArtworkTile(item, root, currentLanguage(), { authorOnly: true })).join("");
      artworkGrid.querySelectorAll(".fursona-artwork-tile").forEach((tile) => {
        const image = tile.querySelector(".artwork-tile-image");
        if (!image) return;
        const updateFormat = () => {
          if (!image.naturalWidth || !image.naturalHeight) return;
          const ratio = image.naturalWidth / image.naturalHeight;
          tile.dataset.artworkFormat = ratio > 1.15 ? "landscape" : ratio < 0.85 ? "portrait" : "square";
          tile.style.setProperty("--artwork-ratio", `${image.naturalWidth} / ${image.naturalHeight}`);
        };
        tile.dataset.artworkFormat = "square";
        image.addEventListener("load", updateFormat, { once: true });
        if (image.complete) updateFormat();
      });
    };
    renderCopy();
    renderTiles();
    renderArtworkTiles();
    document.addEventListener("languagechange", renderCopy, signal ? { signal } : undefined);
    document.addEventListener("languagechange", renderTiles, signal ? { signal } : undefined);
    document.addEventListener("languagechange", renderArtworkTiles, signal ? { signal } : undefined);
  } catch (error) {
    if (signal?.aborted) return;
    console.error("Fursona page content could not be loaded:", error);
    const errorMessage = currentLanguage() === "ru" ? "Не удалось загрузить материалы страницы фурсоны." : "Unable to load fursona page content.";
    if (grid) grid.innerHTML = `<div class="error-state">${errorMessage}</div>`;
    if (artworkGrid) artworkGrid.innerHTML = `<div class="error-state">${errorMessage}</div>`;
  }
}

function initials(name) {
  return String(name || "").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase();
}

export async function initCollaborationsPage(root = "./", { signal } = {}) {
  const grid = document.querySelector("[data-collaborations]");
  if (!grid) return;
  const search = document.querySelector("[data-collaboration-search]");
  const count = document.querySelector("[data-collaboration-count]");
  try {
    const data = await fetchJSON(`${root}data/collaborations.json`, { signal });
    if (signal?.aborted) return;
    const render = () => {
      const language = currentLanguage();
      const query = (search?.value || "").trim().toLocaleLowerCase();
      const items = [...(data.items || [])]
        .sort((a, b) => ({ partner: 0, friend: 1 }[a.relationship] ?? 2) - ({ partner: 0, friend: 1 }[b.relationship] ?? 2))
        .filter((person) => {
        const haystack = [person.name, localized(person.role, currentLanguage(), ""), ...(person.collaborations || []).map((item) => typeof item.title === "string" ? item.title : localized(item.title, currentLanguage(), ""))].join(" ").toLocaleLowerCase();
        return haystack.includes(query);
      });
      if (count) count.textContent = language === "ru"
        ? `${items.length} ${items.length === 1 ? "участник" : "участников"} · ${(data.items || []).reduce((n, p) => n + (p.collaborations || []).length, 0)} совместных публикаций`
        : `${items.length} collaborators · ${(data.items || []).reduce((n, p) => n + (p.collaborations || []).length, 0)} collaborative posts`;
      if (!items.length) {
        grid.innerHTML = `<p class="empty-state">${language === "ru" ? "Ничего не найдено." : "No collaborators found."}</p>`;
        return;
      }
      grid.innerHTML = items.map((person) => {
        const avatar = person.avatar
          ? `<img src="${escapeHTML(assetUrl(root, person.avatar))}" alt="" loading="lazy">`
          : `<span aria-hidden="true">${escapeHTML(initials(person.name))}</span>`;
        const collabs = (person.collaborations || []).map((collab) => {
          const links = (collab.links || []).map((link) =>
            `<a class="collaboration-link" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.platform)} ↗</a>`
          ).join("");
          return `<div class="collaboration-entry">
            <div class="collaboration-entry-heading"><strong>${escapeHTML(localized(collab.title, language, language === "ru" ? "Совместная публикация" : "Collaborative post"))}</strong>${collab.date ? `<time datetime="${escapeHTML(collab.date)}">${escapeHTML(collab.date)}</time>` : ""}</div>
            <div class="collaboration-links">${links}</div>
          </div>`;
        }).join("");
        return `<article class="collaborator-card">
          <div class="collaborator-identity"><div class="collaborator-avatar">${avatar}</div><div><h2>${escapeHTML(person.name)}${person.relationship === "partner" ? ' <span class="relationship-mark partner" title="Partner" aria-label="Partner">♥</span>' : person.relationship === "friend" ? ' <span class="relationship-mark friend" title="Friend" aria-label="Friend">★</span>' : ""}</h2><span class="meta-chip">${escapeHTML(localized(person.type, language, language === "ru" ? "Коллаборация" : "Collaboration"))}</span></div></div>
          ${person.role ? `<p class="collaborator-role">${escapeHTML(localized(person.role, language, ""))}</p>` : ""}<div class="collaborator-projects">${collabs}</div>
        </article>`;
      }).join("");
    };
    render();
    search?.addEventListener("input", render, signal ? { signal } : undefined);
    document.addEventListener("languagechange", render, signal ? { signal } : undefined);
  } catch (error) {
    if (signal?.aborted) return;
    console.error("Collaborations could not be loaded:", error);
    grid.innerHTML = `<div class="error-state">${currentLanguage() === "ru" ? "Не удалось загрузить список коллабораций." : "Unable to load collaborations."}</div>`;
  }
}

export async function initOrdersPage(root = "./", { signal } = {}) {
  const grid = document.querySelector("[data-software-services]");
  if (!grid) return;
  try {
    const data = await fetchJSON(`${root}data/commissions.json`, { signal });
    if (signal?.aborted) return;
    const render = () => {
      const language = currentLanguage();
      const services = data.softwareServices || [];
      grid.innerHTML = services.map((service) => {
        const features = (service.features || []).map((feature) =>
          `<li>${escapeHTML(localized(feature, language, ""))}</li>`
        ).join("");
        return `<article class="software-service-card">
          <p class="eyebrow">${language === "ru" ? "РАЗРАБОТКА НА ЗАКАЗ" : "CUSTOM DEVELOPMENT"}</p>
          <h3>${escapeHTML(localized(service.title, language, service.id))}</h3>
          <p>${escapeHTML(localized(service.description, language, ""))}</p>
          ${features ? `<ul>${features}</ul>` : ""}
          ${service.contactUrl ? `<a class="button button-primary" href="${escapeHTML(service.contactUrl)}">${language === "ru" ? "Обсудить проект" : "Discuss a project"} ↗</a>` : ""}
        </article>`;
      }).join("");
    };
    render();
    document.addEventListener("languagechange", render, signal ? { signal } : undefined);
  } catch (error) {
    if (signal?.aborted) return;
    console.error("Software service content could not be loaded:", error);
    grid.innerHTML = `<div class="error-state">${currentLanguage() === "ru" ? "Не удалось загрузить услуги разработки." : "Unable to load development services."}</div>`;
  }
}
