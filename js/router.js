/** Lightweight History API router for the static GitHub Pages site. */
const ROUTES = new Map([
  ["/", { page: "home", file: "index.html", titleKey: "pageTitles.home" }],
  ["/index.html", { page: "home", file: "index.html", titleKey: "pageTitles.home" }],
  ["/pages/artworks.html", { page: "artworks", file: "pages/artworks.html", titleKey: "pageTitles.artworks" }],
  ["/pages/apps.html", { page: "projects", file: "pages/projects.html", titleKey: "pageTitles.projects" }],
  ["/pages/projects.html", { page: "projects", file: "pages/projects.html", titleKey: "pageTitles.projects" }],
  ["/pages/games.html", { page: "projects", file: "pages/projects.html", titleKey: "pageTitles.projects" }],
  ["/pages/fursona.html", { page: "fursona", file: "pages/fursona.html", titleKey: "pageTitles.fursona" }],
  ["/pages/orders.html", { page: "orders", file: "pages/orders.html", titleKey: "pageTitles.orders" }],
  ["/pages/collaborations.html", { page: "collaborations", file: "pages/collaborations.html", titleKey: "pageTitles.collaborations" }],
  ["/pages/app-details.html", { page: "project-details", file: "pages/project-details.html", titleKey: "pageTitles.projectDetails" }],
  ["/pages/project-details.html", { page: "project-details", file: "pages/project-details.html", titleKey: "pageTitles.projectDetails" }],
  ["/pages/game-details.html", { page: "project-details", file: "pages/project-details.html", titleKey: "pageTitles.projectDetails" }]
]);

export function createRouter({ root, onRoute }) {
  const base = new URL(root, location.href);
  let activeRequest = 0;

  function resolve(url) {
    const parsed = new URL(url, location.href);
    if (parsed.origin !== location.origin || !parsed.pathname.startsWith(base.pathname)) return null;
    const relative = `/${parsed.pathname.slice(base.pathname.length)}`.replace(/^\/$/, "/");
    const route = ROUTES.get(relative);
    return route ? { ...route, url: parsed, path: relative } : null;
  }

  async function navigate(url, { replace = false, scroll = true } = {}) {
    const route = resolve(url);
    if (!route) { location.assign(url); return; }
    const requestId = ++activeRequest;
    try {
      const response = await fetch(new URL(route.file, base), { headers: { "X-Requested-With": "SPA-Navigation" } });
      if (!response.ok) throw new Error(`Unable to load ${route.file}: ${response.status}`);
      const html = await response.text();
      const documentFragment = new DOMParser().parseFromString(html, "text/html");
      const nextMain = documentFragment.querySelector("#main-content");
      if (!nextMain) throw new Error(`Route ${route.file} has no #main-content`);
      if (requestId !== activeRequest) return;

      const main = document.querySelector("#main-content");
      main.replaceChildren(...Array.from(nextMain.childNodes).map((node) => document.importNode(node, true)));
      document.documentElement.dataset.page = route.page;
      document.documentElement.dataset.titleKey = route.titleKey;
      const description = documentFragment.querySelector('meta[name="description"]')?.content;
      if (description) document.querySelector('meta[name="description"]')?.setAttribute("content", description);
      if (replace) history.replaceState({ spa: true }, "", route.url);
      else history.pushState({ spa: true }, "", route.url);
      await onRoute(route);
      if (scroll) {
        if (route.url.hash) document.querySelector(decodeURIComponent(route.url.hash))?.scrollIntoView();
        else window.scrollTo({ top: 0, behavior: "auto" });
      }
    } catch (error) {
      console.error("Navigation failed; falling back to a full page load.", error);
      location.assign(url);
    }
  }

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const anchor = event.target.closest("a[href]");
    if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return;
    const current = resolve(location.href);
    const next = resolve(url.href);
    if (!next) return;
    if (current?.path === next.path && url.search === location.search && url.hash) return;
    event.preventDefault();
    navigate(url.href);
  });
  window.addEventListener("popstate", () => navigate(location.href, { replace: true, scroll: true }));

  return { navigate, resolve };
}
