import { fetchJSON } from "./data.js";

const STORAGE_KEY = "maxupshur-language";
const getValue = (object, path) => String(path || "").split(".").filter(Boolean)
  .reduce((value, key) => value?.[key], object);

function normalizeLocale(locale) {
  try { return Intl.getCanonicalLocales(String(locale || "").replaceAll("_", "-"))[0] || ""; }
  catch { return ""; }
}

function localeCandidates(locale) {
  const canonical = normalizeLocale(locale);
  if (!canonical) return [];
  const parts = canonical.split("-");
  return parts.map((_, index) => parts.slice(0, parts.length - index).join("-"));
}

export async function initLocalization(root) {
  const registry = await fetchJSON(`${root}data/localization/locales.json`);
  const supported = (registry.supportedLocales || [registry.defaultLocale || "en"])
    .map(normalizeLocale).filter(Boolean);
  const defaultLocale = normalizeLocale(registry.defaultLocale) || supported[0] || "en";
  const supportedSet = new Set(supported);
  const resolveSupported = (requested) => localeCandidates(requested).find((tag) => supportedSet.has(tag));

  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ }
  const browserPreferences = [
    ...(navigator.languages || []),
    navigator.language
  ].filter(Boolean);
  let language = resolveSupported(saved)
    || browserPreferences.map(resolveSupported).find(Boolean)
    || defaultLocale;

  async function loadDictionary(locale) {
    return fetchJSON(`${root}data/localization/${locale}.json`);
  }

  let dictionary;
  try { dictionary = await loadDictionary(language); }
  catch (error) {
    console.error(`Could not load ${language}; falling back to ${defaultLocale}.`, error);
    language = defaultLocale;
    dictionary = await loadDictionary(defaultLocale);
  }

  let fallbackLocales = (registry.fallbackLocales?.[language] || [])
    .map(normalizeLocale).filter(Boolean);

  function applyTranslations() {
    document.documentElement.lang = language;
    const title = getValue(dictionary, document.documentElement.dataset.titleKey);
    if (typeof title === "string") document.title = title;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = getValue(dictionary, element.dataset.i18n);
      if (typeof value !== "string") return;
      const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
      if (textNode) textNode.nodeValue = value;
      else element.insertBefore(document.createTextNode(value), element.firstChild);
    });

    for (const [attribute, selector] of [
      ["placeholder", "data-i18n-placeholder"],
      ["aria-label", "data-i18n-aria-label"],
      ["title", "data-i18n-title"]
    ]) {
      document.querySelectorAll(`[${selector}]`).forEach((element) => {
        const value = getValue(dictionary, element.getAttribute(selector));
        if (typeof value === "string") element.setAttribute(attribute, value);
      });
    }

    document.querySelectorAll("[data-language]").forEach((button) => {
      button.setAttribute("aria-pressed", String(normalizeLocale(button.dataset.language) === language));
    });
    document.dispatchEvent(new CustomEvent("languagechange", {
      detail: { language, dictionary, fallbackLocales }
    }));
  }

  async function setLanguage(requestedLocale) {
    const nextLocale = resolveSupported(requestedLocale);
    if (!nextLocale || nextLocale === language) return;
    try {
      const nextDictionary = await loadDictionary(nextLocale);
      language = nextLocale;
      dictionary = nextDictionary;
      fallbackLocales = (registry.fallbackLocales?.[language] || [])
        .map(normalizeLocale).filter(Boolean);
      try { localStorage.setItem(STORAGE_KEY, language); } catch { /* Keep selection for this session. */ }
      applyTranslations();
    } catch (error) {
      console.error(`Could not switch language to ${nextLocale}.`, error);
    }
  }

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });

  applyTranslations();
  return {
    get language() { return language; },
    get dictionary() { return dictionary; },
    get fallbackLocales() { return fallbackLocales; },
    get supportedLocales() { return [...supported]; },
    refresh: applyTranslations
  };
}
