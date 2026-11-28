import { assetUrl } from "./components.js";

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function initLiveTiles(root = "./") {
  const grid = document.querySelector(".live-tile-grid");
  if (!grid) return;

  try {
    const response = await fetch(`${root}data/live-tiles.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const data = await response.json();
    const images = [...new Set((data.images || []).filter(
      (path) => typeof path === "string" && path.trim()
    ))];

    if (!images.length) throw new Error("No live tile images configured");

    // Eight slots: two images for each of the four animated tiles.
    // Reuse images only when the JSON list contains fewer than eight entries.
    let pool = [];
    while (pool.length < 8) pool.push(...shuffle(images));
    const selected = pool.slice(0, 8);

    grid.querySelectorAll(".about-live-tile").forEach((tile, index) => {
      const imageContainer = tile.querySelector(".live-tile-image");
      if (!imageContainer) return;

      const faceImages = selected.slice(index * 2, index * 2 + 2);
      imageContainer.replaceChildren(...faceImages.map((path, faceIndex) => {
        const face = document.createElement("div");
        face.className = faceIndex === 0 ? "live-tile-face" : "live-tile-face live-tile-face-back";
        const image = document.createElement("img");
        image.src = assetUrl(root, path);
        image.alt = "";
        image.loading = "lazy";
        face.append(image);
        return face;
      }));
    });
  } catch (error) {
    console.error("Unable to load live tile images:", error);
  }
}
