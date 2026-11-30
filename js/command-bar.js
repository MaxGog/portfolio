const labels = {
  en: { search: "Search", viewGrid: "Grid view", viewList: "List view", socials: "Social networks", apps: "Applications", games: "Games", back: "Back", top: "Back to top", openDA: "DeviantArt", openFA: "Fur Affinity", openAS: "ArtStation", commands: "Page commands" },
  ru: { search: "Поиск", viewGrid: "Сетка", viewList: "Список", socials: "Соцсети", apps: "Приложения", games: "Игры", back: "Назад", top: "Наверх", openDA: "DeviantArt", openFA: "Fur Affinity", openAS: "ArtStation", commands: "Команды страницы" }
};

// Use the repository's original icon assets instead of drawing replacement SVGs.
const iconFiles = {
  grid: "card.svg",
  list: "line_horizontal.svg",
  apps: "apps.svg",
  projects: "apps.svg",
  games: "games.svg",
  artworks: "album.svg",
  socials: "socials.svg",
  top: "arrow_up.svg",
  back: "arrow_up.svg"
};

const icon = (name, root, extraClass = "") => {
  const file = iconFiles[name];
  if (!file) return "";
  const rotation = name === "back" ? " style=\"transform:rotate(-90deg)\"" : "";
  return `<span class="command-icon ${extraClass}" aria-hidden="true"><img src="${root}assets/icons/${file}" alt=""${rotation}></span>`;
};
const button = (action, iconName, text, root, extra = "") =>
  `<button class="command-button" type="button" data-command="${action}" ${extra}>${icon(iconName, root)}<span>${text}</span></button>`;
const link = (href, iconName, text, root, external = false, brand = false) =>
  `<a class="command-button" href="${href}" ${external ? 'target="_blank" rel="noopener noreferrer"' : ''}>${brand ? '<span class="command-icon command-brand-icon" aria-hidden="true">Aa</span>' : icon(iconName, root)}<span>${text}</span></a>`;

let commandBarContext;

export function updateCommandBar(page = document.documentElement.dataset.page || "home", root = document.documentElement.dataset.root || "./") {
  if (!commandBarContext) return;
  commandBarContext.page = page;
  commandBarContext.root = root;
  commandBarContext.render();
}

export function initCommandBar(root = document.documentElement.dataset.root || "./") {
  const bar = document.querySelector("[data-command-bar]");
  if (!bar || bar.dataset.initialized === "true") return;
  bar.dataset.initialized = "true";

  let page = document.documentElement.dataset.page || "home";
  const searchValues = new Map();
  const lang = () => document.documentElement.lang === "ru" ? labels.ru : labels.en;

  function render() {
    const catalogueToolbar = document.querySelector("#main-content .catalog-toolbar");
    const incomingSearch = catalogueToolbar?.querySelector(".search-field");
    const retainedSearch = bar.querySelector(".command-search-field");
    const kind = page === "projects" || page === "apps" || page === "games" ? "projects" : null;
    const catalogueSearch = kind ? (incomingSearch || retainedSearch) : null;
    const searchInput = catalogueSearch?.querySelector("input[type='search']");
    const t = lang();
    let content = "";

    if (kind) {
      content = `<div class="command-group command-group-primary">${button("view-grid", "grid", t.viewGrid, root, 'data-view-mode="grid" aria-pressed="true"')}${button("view-list", "list", t.viewList, root, 'data-view-mode="list" aria-pressed="false"')}</div><div class="command-spacer"></div>`;
    } else if (page === "artworks") {
      // The supplied asset set has no individual DeviantArt / Fur Affinity /
      // ArtStation marks, so keep their names as text rather than inventing icons.
      content = `<div class="command-group command-group-primary">${link("https://www.deviantart.com/maxupshur", "artworks", t.openDA, root, true)}${link("https://www.furaffinity.net/user/larrymaxs/", "artworks", t.openFA, root, true)}${link("https://maxgog.artstation.com", "artworks", t.openAS, root, true)}</div><div class="command-spacer"></div>${button("scroll-top", "top", t.top, root)}`;
    } else if (page === "project-details" || page === "game-details") {
      const back = page === "project-details" ? `${root}pages/projects.html` : `${root}pages/projects.html`;
      content = `<div class="command-group command-group-primary">${link(back, "back", t.back, root)}</div><div class="command-spacer"></div>${button("scroll-top", "top", t.top, root)}`;
    } else {
      content = `<div class="command-group command-group-primary">${link(`${root}pages/projects.html`, "projects", t.projects || t.apps, root)}${link(`${root}index.html#socials`, "socials", t.socials, root)}</div><div class="command-spacer"></div>${button("scroll-top", "top", t.top, root)}`;
    }

    if (searchInput && kind) {
      searchInput.dataset.catalogSearch = kind;
      if (searchValues.has(kind)) searchInput.value = searchValues.get(kind);
      catalogueSearch.classList.add("command-search-field");
    }

    bar.innerHTML = content;
    if (kind && catalogueSearch) {
      bar.prepend(catalogueSearch);
      if (catalogueToolbar) catalogueToolbar.classList.add("catalog-toolbar-secondary");
    }
    bar.setAttribute("aria-label", t.commands);
  }

  commandBarContext = {
    render,
    get page() { return page; },
    set page(value) { page = value; },
    get root() { return root; },
    set root(value) { root = value; }
  };
  render();
  document.addEventListener("languagechange", render);

  bar.addEventListener("input", (event) => {
    const input = event.target.closest("[data-catalog-search]");
    if (!input) return;
    const kind = input.dataset.catalogSearch;
    searchValues.set(kind, input.value);
    document.dispatchEvent(new CustomEvent("catalogsearch", { detail: { kind, query: input.value } }));
  });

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
