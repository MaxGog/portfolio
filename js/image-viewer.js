import { createMediaViewer } from "./media-viewer-component.js";
/** Full-screen image viewer for app/game screenshots and other opted-in images. */
export function initImageViewer() {
  if (document.querySelector("[data-image-viewer]")) return;
  const dialog = createMediaViewer();
  document.body.append(dialog);
  const image = dialog.querySelector(".image-viewer-image");
  const details = dialog.querySelector(".image-viewer-details");
  const detailTitle = dialog.querySelector(".image-viewer-title");
  const detailDescription = dialog.querySelector(".image-viewer-description");
  const detailKicker = dialog.querySelector(".image-viewer-details > .eyebrow");
  const detailLinksSection = dialog.querySelector(".image-viewer-links");
  const detailLinks = dialog.querySelector(".image-viewer-links ul");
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
    details.hidden = true;
    dialog.classList.remove("has-artwork-details");
    if (!dialog.open) dialog.showModal();
  };

  // Delegation keeps the viewer working for content rendered after SPA navigation.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;

    const artwork = target.closest("[data-artwork-viewer]");
    if (artwork) {
      const source = artwork.querySelector(".artwork-tile-image");
      if (!source) return;
      event.preventDefault();
      const authorOnly = artwork.hasAttribute("data-artwork-author-only");
      const author = artwork.dataset.artworkAuthor || "";
      image.src = source.currentSrc || source.src;
      image.alt = authorOnly && author
        ? `Artwork by ${author}`
        : artwork.dataset.artworkTitle || "Artwork";
      detailKicker.textContent = authorOnly
        ? (document.documentElement.lang === "ru" ? "АВТОР ИЛЛЮСТРАЦИИ" : "ARTIST")
        : "ARTWORK";
      detailTitle.textContent = authorOnly ? author : artwork.dataset.artworkTitle || "";
      detailDescription.textContent = authorOnly ? "" : artwork.dataset.artworkDescription || "";
      detailDescription.hidden = authorOnly;
      detailLinksSection.hidden = authorOnly;
      let links = [];
      try { links = JSON.parse(artwork.dataset.artworkLinks || "[]"); } catch { links = []; }
      detailLinks.replaceChildren();
      links.forEach((link) => {
        if (!link || !link.url) return;
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = link.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = link.label || "Open artwork";
        a.insertAdjacentText("beforeend", " ↗");
        li.append(a);
        detailLinks.append(li);
      });
      details.hidden = authorOnly && !author;
      dialog.classList.toggle("has-artwork-details", !details.hidden);
      if (!dialog.open) dialog.showModal();
      return;
    }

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
  dialog.addEventListener("close", () => {
    image.removeAttribute("src");
    dialog.classList.remove("has-artwork-details");
    details.hidden = true;
    detailTitle.textContent = "";
    detailDescription.textContent = "";
    detailKicker.textContent = "ARTWORK";
    detailDescription.hidden = false;
    detailLinksSection.hidden = false;
    detailLinks.replaceChildren();
  });
}
