import { initNavigation } from "./navigation.js";
import { initLocalization } from "./localization.js";
import { initSharedComponents, loadSharedComponents } from "./components.js";
import { initCatalogs } from "./catalog.js";
import { initCommandBar } from "./command-bar.js";
import { initPivotControls } from "./pivot.js";
import { initLiveTiles } from "./live-tiles.js";
import { initImageViewer } from "./image-viewer.js";
import { initArtworkPage } from "./artworks.js";

const root = document.documentElement.dataset.root || "./";

try {
  // Render the shared shell before initializing modules that query its elements.
  await loadSharedComponents(root);

  initImageViewer();
  initNavigation();
  initSharedComponents();
  initCommandBar();
  initPivotControls();
  await initLiveTiles(root);

  const localization = await initLocalization(root);
  const getLanguageState = () => ({
    language: localization.language,
    dictionary: localization.dictionary
  });

  await initCatalogs(root, getLanguageState);
  await initArtworkPage(root);
} catch (error) {
  console.error("Site initialization failed:", error);
}
