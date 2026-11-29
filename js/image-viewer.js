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

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest(".image-viewer-trigger");
    if (trigger) {
      // Live tiles contain two faces; open the currently visible one.
      const source = trigger.querySelector(".live-tile-face.is-active img")
        || trigger.querySelector("img");
      if (!source) return;
      image.src = source.currentSrc || source.src;
      image.alt = source.alt || "";
      caption.textContent = source.alt || "";
      if (!dialog.open) dialog.showModal();
      return;
    }
    if (event.target.closest("[data-viewer-close]")) close();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  });
  dialog.addEventListener("close", () => { image.removeAttribute("src"); });
}
