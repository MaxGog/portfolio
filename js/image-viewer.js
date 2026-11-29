/** Full-screen image viewer for app/game screenshots and other opted-in images. */
export function initImageViewer() {
  if (document.querySelector("[data-image-viewer]")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "image-viewer";
  dialog.dataset.imageViewer = "";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML = `
    <button class="image-viewer-close" type="button" aria-label="Close image viewer" data-viewer-close>×</button>
    <img class="image-viewer-image" alt="">
    <p class="image-viewer-caption" aria-live="polite"></p>`;
  document.body.append(dialog);
  const image = dialog.querySelector(".image-viewer-image");
  const caption = dialog.querySelector(".image-viewer-caption");
  const close = () => dialog.close();

  const classifyScreenshot = (img) => {
    const grid = img.closest(".screenshot-grid");
    const item = img.closest(".screenshot-item");
    if (!grid || !item || !img.naturalWidth || !img.naturalHeight) return;
    item.classList.toggle("screenshot-landscape", img.naturalWidth / img.naturalHeight >= 1.25);
    item.classList.toggle("screenshot-portrait", img.naturalWidth / img.naturalHeight < 1.25);
  };
  document.addEventListener("load", (event) => {
    if (event.target instanceof HTMLImageElement) classifyScreenshot(event.target);
  }, true);
  document.querySelectorAll(".screenshot-grid img").forEach(classifyScreenshot);

  const openImage = (source, label = "") => {
    if (!source) return;
    image.src = source.currentSrc || source.src;
    image.alt = source.alt || label || "";
    caption.textContent = label || source.alt || "";
    if (!dialog.open) dialog.showModal();
  };

  // Delegation keeps the viewer working for content rendered after SPA navigation.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;

    const trigger = target.closest(".image-viewer-trigger");
    if (trigger) {
      const source = trigger.querySelector(".live-tile-face.is-active img")
        || trigger.querySelector("img");
      if (!source) return;
      event.preventDefault();
      openImage(source);
      return;
    }

    // Artwork tiles are links; clicking directly on the illustration opens it
    // in the viewer, while the rest of the tile keeps its external-link action.
    const artworkTile = target.closest(".artwork-live-tile");
    if (artworkTile && !target.closest(".artwork-tile-open")) {
      const artworkImage = artworkTile.querySelector(".artwork-tile-image");
      if (artworkImage) {
        event.preventDefault();
        const label = artworkTile.querySelector(".artwork-tile-copy strong")?.textContent?.trim() || "";
        openImage(artworkImage, label);
        return;
      }
    }

    if (target.closest("[data-viewer-close]")) close();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => { image.removeAttribute("src"); });
}
