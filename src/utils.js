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

export function thumb(url, alt, cls = "") {
  const src = safeUrl(url);
  return src
    ? `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" data-fallback="${esc(alt)}">`
    : `<div class="thumb-fallback ${cls}">${esc(alt || "No image")}</div>`;
}

// Replace broken thumbnails with a styled fallback (event delegation, capture phase).
document.addEventListener("error", (e) => {
  const img = e.target;
  if (img.tagName === "IMG" && img.dataset.fallback !== undefined) {
    const d = document.createElement("div");
    d.className = "thumb-fallback " + img.className;
    d.textContent = img.dataset.fallback || "No image";
    img.replaceWith(d);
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
