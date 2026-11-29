const labels = {
  en: { search: "Search", viewGrid: "Grid view", viewList: "List view", openArt: "Open galleries", socials: "Social networks", home: "Home", apps: "Applications", games: "Games", about: "About", back: "Back", top: "Back to top", openDA: "DeviantArt", openFA: "Fur Affinity", openAS: "ArtStation", commands: "Page commands" },
  ru: { search: "Поиск", viewGrid: "Сетка", viewList: "Список", openArt: "Открыть галереи", socials: "Соцсети", home: "Главная", apps: "Приложения", games: "Игры", about: "Обо мне", back: "Назад", top: "Наверх", openDA: "DeviantArt", openFA: "Fur Affinity", openAS: "ArtStation", commands: "Команды страницы" }
};

const iconPaths = {
  "⌕": '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m16 16 4.5 4.5"/>',
  "▦": '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  "☷": '<path d="M4 6h16M4 12h16M4 18h16"/>',
  "↻": '<path d="M20 7v5h-5"/><path d="M19 12a7 7 0 1 1-2-5"/>',
  "↑": '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  "←": '<path d="M20 12H4m7-7-7 7 7 7"/>',
  "↗": '<path d="M14 4h6v6m0-6-9 9"/><path d="M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6"/>',
  "▧": '<rect x="4" y="4" width="16" height="16"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  "◈": '<path d="M8 8h8l5 4-5 4H8l-5-4z"/>',
  "◎": '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6"/>'
};
const iconAssets = { "⌕": "search.svg", "▦": "card.svg", "☷": "album.svg", "↑": "arrow_up.svg", "◈": "games.svg", "◎": "socials.svg", "▧": "code.svg" };
const icon = (glyph) => {
  if (glyph === "dA" || glyph === "FA" || glyph === "AS") return `<span class="command-icon command-brand-icon" aria-hidden="true">${glyph}</span>`;
  const asset = iconAssets[glyph];
  if (asset) return `<span class="command-icon" aria-hidden="true"><img src="${(document.documentElement.dataset.root || "./")}assets/icons/${asset}" alt=""></span>`;
  const path = iconPaths[glyph] || '<circle cx="12" cy="12" r="8"/>';
  return `<span class="command-icon" aria-hidden="true"><svg viewBox="0 0 24 24">${path}</svg></span>`;
};
const button = (action, glyph, text, extra = "") => `<button class="command-button" type="button" data-command="${action}" ${extra}>${icon(glyph)}<span>${text}</span></button>`;
const link = (href, glyph, text, external = false) => `<a class="command-button" href="${href}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${icon(glyph)}<span>${text}</span></a>`;

export function initCommandBar() {
  const bar = document.querySelector("[data-command-bar]");
  if (!bar) return;
  const root = document.documentElement.dataset.root || "./";
  const page = document.documentElement.dataset.page || "home";
  const catalogueToolbar = document.querySelector(".catalog-toolbar");
  const catalogueSearch = catalogueToolbar?.querySelector(".search-field");
  const lang = () => document.documentElement.lang === "ru" ? labels.ru : labels.en;

  function render() {
    const t = lang();
    let content = "";
    if (page === "apps" || page === "games") {
      const kind = page;
      content = `<div class="command-group command-group-primary">${button("view-grid", "▦", t.viewGrid, 'data-view-mode="grid" aria-pressed="true"')}${button("view-list", "☷", t.viewList, 'data-view-mode="list" aria-pressed="false"')}</div><div class="command-spacer"></div>`;
    } else if (page === "artworks") {
      content = `<div class="command-group command-group-primary">${link("https://www.deviantart.com/maxupshur", "dA", t.openDA, true)}${link("https://www.furaffinity.net/user/larrymaxs/", "FA", t.openFA, true)}${link("https://maxgog.artstation.com", "AS", t.openAS, true)}</div><div class="command-spacer"></div>${button("scroll-top", "↑", t.top)}`;
    } else if (page === "app-details" || page === "game-details") {
      const back = page === "app-details" ? `${root}pages/apps.html` : `${root}pages/games.html`;
      content = `<div class="command-group command-group-primary">${link(back, "←", t.back)}</div><div class="command-spacer"></div>${button("scroll-top", "↑", t.top)}`;
    } else {
      content = `<div class="command-group command-group-primary">${link(`${root}pages/apps.html`, "▦", t.apps)}${link(`${root}pages/games.html`, "◈", t.games)}${link(`${root}index.html#socials`, "◎", t.socials)}</div><div class="command-spacer"></div>${button("scroll-top", "↑", t.top)}`;
    }
    bar.innerHTML = content;
    bar.setAttribute("aria-label", t.commands);

    // Keep the existing search input and its catalog behavior; only relocate its visual control.
    if (page === "apps" || page === "games") {
      if (catalogueSearch) {
        catalogueSearch.classList.add("command-search-field");
        bar.prepend(catalogueSearch);
      }
      if (catalogueToolbar) catalogueToolbar.classList.add("catalog-toolbar-secondary");
    }
  }
  render();
  document.addEventListener("languagechange", render);

  bar.addEventListener("click", (event) => {
    const control = event.target.closest("[data-command]");
    if (!control) return;
    const action = control.dataset.command;
    if (action === "view-grid" || action === "view-list") {
      const mode = action === "view-list" ? "list" : "grid";
      const catalog = document.querySelector("[data-catalog]");
      if (!catalog) return;
      catalog.dataset.view = mode;
      bar.querySelectorAll("[data-view-mode]").forEach((item) => item.setAttribute("aria-pressed", String(item.dataset.viewMode === mode)));
    } else if (action === "scroll-top") {
      window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  });
}
