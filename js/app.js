import { initNavigation, updateNavigation } from "./navigation.js";
import { initLocalization } from "./localization.js";
import { initSharedComponents, loadSharedComponents } from "./components.js";
import { initContentPages } from "./content-renderer.js";
import { initCommandBar, updateCommandBar } from "./command-bar.js";
import { initPivotControls } from "./pivot.js";
import { initLiveTiles } from "./live-tiles.js";
import { initImageViewer } from "./image-viewer.js";
import { initArtworkPage } from "./artworks.js";
import { initFursonaPage, initCollaborationsPage, initOrdersPage } from "./extra-pages.js";
import { createRouter } from "./router.js";

const root = new URL(document.documentElement.dataset.root || "./", location.href).pathname.replace(/\/?$/, "/");
// Store an absolute site-base path so asset URLs remain valid after pushState.
document.documentElement.dataset.root = root;
let localization;
let pageController;
const languageState = () => ({
  language: localization.language,
  dictionary: localization.dictionary,
  fallbackLocales: localization.fallbackLocales
});

async function renderPage(route) {
  pageController?.abort();
  pageController = new AbortController();
  const { signal } = pageController;
  // Update the persistent shell's route context before refreshing translations:
  // refresh() dispatches `languagechange` synchronously and CommandBar listens
  // to that event, so it must never render using the previous route's page kind.
  updateNavigation(route.page);
  updateCommandBar(route.page, root);
  localization.refresh();
  initPivotControls({ signal });
  await Promise.all([
    initLiveTiles(root, { signal }),
    initContentPages(root, languageState, { signal }),
    initArtworkPage(root, { signal }),
    initFursonaPage(root, { signal }),
    initCollaborationsPage(root, { signal }),
    initOrdersPage(root, { signal })
  ]);
}

try {
  // Shared chrome is fetched and mounted exactly once for this document.
  await loadSharedComponents(root);
  initSharedComponents();
  initNavigation();
  initCommandBar(root);
  initImageViewer();
  localization = await initLocalization(root);

  const router = createRouter({ root, onRoute: renderPage });
  window.siteRouter = router;
  const initial = router.resolve(location.href);
  if (initial) await renderPage(initial);
} catch (error) {
  console.error("Site initialization failed:", error);
  const main = document.querySelector("#main-content");
  if (main) main.insertAdjacentHTML("afterbegin", '<p class="error-state" role="alert">The site could not be initialized. Please reload the page.</p>');
}
