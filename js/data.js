/** Shared JSON loading utilities for static content files. */
export async function fetchJSON(url, { signal, cache = "no-store" } = {}) {
  const response = await fetch(url, { cache, signal });
  if (!response.ok) throw new Error(`Request failed (${response.status}): ${url}`);
  return response.json();
}
