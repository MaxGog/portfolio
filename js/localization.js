const STORAGE_KEY = "maxupshur-language";

function getValue(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

export async function initLocalization(root) {
  const supported = ["en", "ru"];
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* Storage can be disabled. */ }
  const browserLanguage = navigator.language?.slice(0, 2);
  let language = supported.includes(saved) ? saved : (supported.includes(browserLanguage) ? browserLanguage : "en");

  async function loadDictionary(locale) {
    const response = await fetch(`${root}data/localization/${locale}.json`);
    if (!response.ok) throw new Error(`Could not load ${locale} translations`);
    return response.json();
  }

  let dictionary;
  try {
    dictionary = await loadDictionary(language);
  } catch (error) {
    console.error(error);
    language = "en";
    dictionary = await loadDictionary("en");
  }

  function applyTranslations() {
    document.documentElement.lang = language;
    const title = getValue(dictionary, document.documentElement.dataset.titleKey || "");
    if (typeof title === "string") document.title = title;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = getValue(dictionary, element.dataset.i18n);
      if (typeof value === "string") {
        // Update only the element's own text node so nested icons/arrows survive.
        const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
        if (textNode) textNode.nodeValue = value;
        else element.insertBefore(document.createTextNode(value), element.firstChild);
      }
    });
    for (const [attribute, selector] of [["placeholder", "data-i18n-placeholder"], ["aria-label", "data-i18n-aria-label"], ["title", "data-i18n-title"]]) {
      document.querySelectorAll(`[${selector}]`).forEach((element) => {
        const value = getValue(dictionary, element.getAttribute(selector));
        if (typeof value === "string") element.setAttribute(attribute, value);
      });
    }
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
    document.dispatchEvent(new CustomEvent("languagechange", { detail: { language, dictionary } }));
  }

  async function setLanguage(nextLanguage) {
    if (!supported.includes(nextLanguage) || nextLanguage === language) return;
    try {
      dictionary = await loadDictionary(nextLanguage);
      language = nextLanguage;
      try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Language remains active for this session. */ }
      applyTranslations();
    } catch (error) {
      console.error("Language switch failed:", error);
    }
  }

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });

  applyTranslations();
  return { get language() { return language; }, get dictionary() { return dictionary; }, refresh: applyTranslations };
}
