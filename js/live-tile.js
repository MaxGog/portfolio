/**
 * Reusable Windows 10-inspired Live Tile.
 *
 * Usage:
 *   import { createLiveTile } from "./live-tile.js";
 *   container.append(createLiveTile({ images: ["a.jpg", "b.jpg"], alt: "Artwork" }));
 */
export function createLiveTile({
  images = [],
  alt = "",
  size = "square",
  interval = 6500,
  className = "",
  root = "./",
  signal
} = {}) {
  const sources = [...new Set(images.filter((source) => typeof source === "string" && source.trim()))];
  if (!sources.length) throw new Error("LiveTile requires at least one image.");

  const button = document.createElement("button");
  button.type = "button";
  button.className = `image-viewer-trigger live-tile live-tile-${size}${className ? ` ${className}` : ""}`;
  button.setAttribute("aria-label", alt ? `Open image: ${alt}` : "Open live tile image");
  button.setAttribute("aria-haspopup", "dialog");

  const flipper = document.createElement("span");
  flipper.className = "live-tile-flipper";
  flipper.setAttribute("aria-hidden", "true");

  const faces = sources.slice(0, 2);
  faces.forEach((source, index) => {
    const face = document.createElement("span");
    face.className = `live-tile-face${index === 0 ? " is-active" : " live-tile-face-back"}`;
    const image = document.createElement("img");
    image.src = /^(https?:)?\/\//i.test(source) ||
      source.startsWith("/") ||
      source.startsWith("data:")
      ? source
      : `${root}${source.replace(/^\.?\//, "")}`;
    image.alt = alt;
    image.loading = "lazy";
    image.draggable = false;
    face.append(image);
    flipper.append(face);
  });

  button.append(flipper);

  if (faces.length > 1) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let activeIndex = 0;
    let timer = null;
    let paused = false;

    const flip = () => {
      if (paused || document.hidden || reducedMotion.matches) return;
      activeIndex = activeIndex === 0 ? 1 : 0;
      flipper.classList.toggle("is-flipped", activeIndex === 1);
      flipper.querySelectorAll(".live-tile-face").forEach((face, index) => {
        face.classList.toggle("is-active", index === activeIndex);
      });
    };
    const start = () => {
      if (timer || reducedMotion.matches) return;
      timer = window.setInterval(flip, Math.max(2500, Number(interval) || 6500));
    };
    const stop = () => {
      if (timer) window.clearInterval(timer);
      timer = null;
    };

    button.addEventListener("mouseenter", () => { paused = true; });
    button.addEventListener("mouseleave", () => { paused = false; });
    button.addEventListener("focus", () => { paused = true; });
    button.addEventListener("blur", () => { paused = false; });
    reducedMotion.addEventListener?.("change", () => {
      if (reducedMotion.matches) stop();
      else start();
    }, signal ? { signal } : undefined);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    }, signal ? { signal } : undefined);
    signal?.addEventListener("abort", stop, { once: true });
    start();
  }

  return button;
}
