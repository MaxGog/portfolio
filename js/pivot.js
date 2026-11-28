const TEXT = {
  en: { all: "All", released: "Released", development: "In development", prototype: "Prototype", archived: "Archived", deviantart: "DeviantArt", furAffinity: "Fur Affinity", artworksAll: "All galleries" },
  ru: { all: "Все", released: "Выпущено", development: "В разработке", prototype: "Прототипы", archived: "Архив", deviantart: "DeviantArt", furAffinity: "Fur Affinity", artworksAll: "Все галереи" }
};
const STATUS_ORDER = ["released", "in-development", "prototype", "archived"];
const language = () => document.documentElement.lang === "ru" ? "ru" : "en";

function createTab(label, value, selected = false) {
  const node = document.createElement("button");
  node.type = "button";
  node.className = "pivot-tab";
  node.dataset.pivotValue = value;
  node.setAttribute("role", "tab");
  node.setAttribute("aria-selected", String(selected));
  node.tabIndex = selected ? 0 : -1;
  node.textContent = label;
  return node;
}
function selectTab(container, value, focus = false) {
  container.querySelectorAll('[role="tab"]').forEach((node) => {
    const active = node.dataset.pivotValue === value;
    node.setAttribute("aria-selected", String(active));
    node.tabIndex = active ? 0 : -1;
    if (active && focus) node.focus();
  });
}
function wireTabEvents(container, onSelect) {
  container.addEventListener("click", (event) => {
    const selected = event.target.closest('[role="tab"]');
    if (!selected || !container.contains(selected)) return;
    selectTab(container, selected.dataset.pivotValue);
    onSelect(selected.dataset.pivotValue);
  });
  container.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
      (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    const target = tabs[next];
    selectTab(container, target.dataset.pivotValue, true);
    onSelect(target.dataset.pivotValue);
  });
}
function initStatusPivot(container, kind) {
  const catalog = document.querySelector(`[data-catalog="${kind}"]`);
  let selectedValue = "all";
  const render = () => {
    const t = TEXT[language()];
    const items = [createTab(t.all, "all", selectedValue === "all")];
    STATUS_ORDER.forEach((status) => {
      const label = status === "in-development" ? t.development : t[status];
      items.push(createTab(label, status, selectedValue === status));
    });
    container.replaceChildren(...items);
  };
  const apply = (value) => {
    selectedValue = value;
    selectTab(container, value);
    if (catalog) catalog.dataset.pivotFilter = value;
    document.dispatchEvent(new CustomEvent("catalogfilterchange", { detail: { kind } }));
  };
  wireTabEvents(container, apply);
  render();
  if (catalog) catalog.dataset.pivotFilter = selectedValue;
  document.addEventListener("languagechange", render);
}
function initArtworkPivot(container) {
  let selectedValue = "all";
  const render = () => {
    const t = TEXT[language()];
    container.replaceChildren(
      createTab(t.artworksAll, "all", selectedValue === "all"),
      createTab(t.deviantart, "deviantart", selectedValue === "deviantart"),
      createTab(t.furAffinity, "furaffinity", selectedValue === "furaffinity")
    );
  };
  const apply = (value) => {
    selectedValue = value;
    selectTab(container, value);
    document.querySelectorAll("[data-artwork-platform]").forEach((card) => {
      card.hidden = value !== "all" && card.dataset.artworkPlatform !== value;
    });
  };
  wireTabEvents(container, apply);
  render();
  document.addEventListener("languagechange", render);
}
export function initPivotControls() {
  document.querySelectorAll("[data-pivot]").forEach((container) => {
    const kind = container.dataset.pivot;
    if (kind === "artworks") initArtworkPivot(container);
    else if (kind === "apps" || kind === "games") initStatusPivot(container, kind);
  });
}
