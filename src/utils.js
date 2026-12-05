export const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const byOrder = (arr) => [...(arr || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

/** Shortcode from an Instagram reel/post URL, or null. */
export function reelShortcode(url) {
  const m = String(url || "").match(/instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : null;
}
export function reelEmbedUrl(url) {
  const code = reelShortcode(url);
  return code ? `https://www.instagram.com/reel/${code}/embed/` : null;
}

/** Only allow http(s) image URLs into src attributes. */
export const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "");

// Brackets around the title, in the logo's style, when a course has no image.
const fallback = (alt, cls = "") =>
  `<div class="thumb-fallback ${cls}"><span>${esc(alt || "No image")}</span></div>`;

export function thumb(url, alt, cls = "") {
  const src = safeUrl(url);
  return src
    ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" data-fallback="${esc(alt)}">`
    : fallback(alt, cls);
}

// Replace broken thumbnails with a styled fallback (event delegation, capture phase).
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback !== undefined) {
    const t = document.createElement("template");
    t.innerHTML = fallback(img.dataset.fallback, img.className);
    img.replaceWith(t.content);
  }
}, true);

export function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

export const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
