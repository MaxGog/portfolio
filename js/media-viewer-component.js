/** Reusable, self-contained media viewer dialog component. */
export function createMediaViewer() {
  const dialog = document.createElement("dialog");
  dialog.className = "image-viewer";
  dialog.dataset.imageViewer = "";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML = `
    <button class="image-viewer-close" type="button" aria-label="Close image viewer" data-viewer-close>×</button>
    <div class="image-viewer-stage"><img class="image-viewer-image" alt=""></div>
    <aside class="image-viewer-details" hidden>
      <p class="eyebrow">ARTWORK</p>
      <h2 class="image-viewer-title"></h2>
      <p class="image-viewer-description"></p>
      <div class="image-viewer-links"><h3>Published on</h3><ul></ul></div>
    </aside>
    `;
  return dialog;
}
