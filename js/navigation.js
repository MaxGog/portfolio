const COMPACT_KEY = "maxupshur-navigation-compact";
const MOBILE_QUERY = window.matchMedia("(max-width: 820px)");

let navigationContext;

export function updateNavigation(page = document.documentElement.dataset.page || "home") {
  const sidebar = navigationContext?.sidebar;
  if (!sidebar) return;
  sidebar.querySelectorAll("[data-nav]").forEach((link) => {
    const key = link.dataset.nav;
    const active = key === page || (page === "app-details" && key === "apps") || (page === "game-details" && key === "games");
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
}

export function initNavigation() {
  const body = document.body;
  const sidebar = document.querySelector("[data-navigation-view]");
  const toggle = document.querySelector("[data-nav-toggle]");
  const backdrop = document.querySelector("[data-nav-close]");
  if (!sidebar || !toggle) return;
  navigationContext = { sidebar };

  let compact = false;
  try { compact = localStorage.getItem(COMPACT_KEY) === "true"; } catch { /* Storage may be unavailable. */ }

  const isMobile = () => MOBILE_QUERY.matches;
  const setButtonState = (expanded) => {
    toggle.setAttribute("aria-expanded", String(expanded));
    const labels = document.documentElement.lang === "ru"
      ? { open: "Открыть панель навигации", close: "Закрыть панель навигации", expand: "Развернуть панель навигации", collapse: "Свернуть панель навигации" }
      : { open: "Open navigation pane", close: "Close navigation pane", expand: "Expand navigation pane", collapse: "Collapse navigation pane" };
    toggle.setAttribute("aria-label", isMobile()
      ? (expanded ? labels.close : labels.open)
      : (compact ? labels.expand : labels.collapse));
    toggle.title = toggle.getAttribute("aria-label");
  };

  const setMobileOpen = (open) => {
    body.classList.toggle("nav-open", open);
    sidebar.inert = !open && isMobile();
    setButtonState(open);
    if (open && isMobile()) {
      const activeLink = sidebar.querySelector(".nav-link.active") || sidebar.querySelector(".nav-link");
      requestAnimationFrame(() => activeLink?.focus());
    }
  };

  const applyMode = () => {
    if (isMobile()) {
      body.classList.remove("nav-compact");
      sidebar.inert = !body.classList.contains("nav-open");
      setButtonState(body.classList.contains("nav-open"));
    } else {
      body.classList.remove("nav-open");
      sidebar.inert = false;
      body.classList.toggle("nav-compact", compact);
      setButtonState(!compact);
    }
  };

  toggle.addEventListener("click", () => {
    if (isMobile()) {
      setMobileOpen(!body.classList.contains("nav-open"));
    } else {
      compact = !compact;
      try { localStorage.setItem(COMPACT_KEY, String(compact)); } catch { /* Storage may be unavailable. */ }
      applyMode();
    }
  });

  backdrop?.addEventListener("click", () => setMobileOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && body.classList.contains("nav-open")) {
      setMobileOpen(false);
      toggle.focus();
    }
  });

  sidebar.querySelectorAll("a.nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (isMobile()) setMobileOpen(false);
    });
  });

  updateNavigation();
  document.addEventListener("languagechange", () => setButtonState(isMobile()
    ? body.classList.contains("nav-open")
    : !compact));

  if (MOBILE_QUERY.addEventListener) MOBILE_QUERY.addEventListener("change", applyMode);
  else MOBILE_QUERY.addListener(applyMode);
  applyMode();
}
