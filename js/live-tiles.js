import { assetUrl } from "./components.js";
import { createLiveTile } from "./live-tile.js";

function shuffle(items) {
  const result = items.slice();
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Loads the home-page tile data and renders each tile with the reusable LiveTile component. */
export async function initLiveTiles(root = "./") {
  const grid = document.querySelector("[data-live-tiles]");
  if (!grid) return;

  try {
    const response = await fetch(`${root}data/live-tiles.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);
    const data = await response.json();
    const images = [...new Set((data.images || []).filter(
      (path) => typeof path === "string" && path.trim()
    ))].map((path) => assetUrl(root, path));
    if (!images.length) throw new Error("No live tile images configured");

    const sizes = ["square", "square", "square", "square", "square", "square"];
    const pool = [];
    while (pool.length < sizes.length * 2) pool.push(...shuffle(images));

    const tiles = sizes.map((size, index) => createLiveTile({
      images: pool.slice(index * 2, index * 2 + 2),
      alt: "Artwork from Max Upshur's gallery",
      size,
      interval: data.interval || 6500,
      root: ""
    }));
    grid.replaceChildren(...tiles);
  } catch (error) {
    console.error("Unable to load live tile images:", error);
  }
}
