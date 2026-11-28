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

export function localized(value, language, fallback = "") {
  if (typeof value === "string") return value;
  return value?.[language] ?? value?.en ?? fallback;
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
