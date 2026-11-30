export function initSharedComponents() {
  document.querySelectorAll("[data-current-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
}

export function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

/**
 * Resolve localized content using BCP-47 fallback rules.
 * Supports plain strings, locale-keyed objects, and explicit fallback values.
 */
export function localized(value, locale, fallback = "", fallbackLocales = ["en"]) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return fallback;

  const normalize = (tag) => String(tag || "").replaceAll("_", "-");
  const candidates = [];
  const add = (tag) => {
    const normalized = normalize(tag);
    if (!normalized) return;
    candidates.push(normalized);
    const base = normalized.split("-")[0];
    if (base && base !== normalized) candidates.push(base);
  };

  add(locale);
  for (const tag of fallbackLocales) add(tag);
  for (const candidate of candidates) {
    if (typeof value[candidate] === "string") return value[candidate];
    const matchedKey = Object.keys(value).find((key) => key.toLowerCase() === candidate.toLowerCase());
    if (matchedKey && typeof value[matchedKey] === "string") return value[matchedKey];
  }
  return typeof value.default === "string" ? value.default : fallback;
}

export function assetUrl(root, path) {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:")) return path;
  return `${root}${path.replace(/^\.?\//, "")}`;
}


/**
 * Loads the site-wide layout from one source of truth.
 * `root` is supplied by each page (`./` on the home page, `../` in /pages).
 */
export async function loadSharedComponents(root = "./") {
  const components = [
    ["[data-shared-navigation]", "navigation.html"],
    ["[data-shared-header]", "header.html"],
    ["[data-shared-footer]", "footer.html"]
  ];

  const loaded = await Promise.all(components.map(async ([selector, file]) => {
    const response = await fetch(`${root}components/${file}`);
    if (!response.ok) {
      throw new Error(`Could not load shared component "${file}" (${response.status}).`);
    }
    const markup = await response.text();
    return { selector, markup: markup.replaceAll("{{root}}", root) };
  }));

  for (const { selector, markup } of loaded) {
    const outlet = document.querySelector(selector);
    if (!outlet) {
      throw new Error(`Shared component outlet not found: ${selector}`);
    }
    outlet.innerHTML = markup;
  }
}
