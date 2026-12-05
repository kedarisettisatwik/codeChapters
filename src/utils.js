export const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const byOrder = (arr) => [...(arr || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

/**
 * Where an episode's video lives and how to play it, or null if the link isn't usable.
 *   youtube:   Shorts / watch / youtu.be links, plays inline and autoplays
 *   file:      a direct .mp4 / .webm / .mov link (e.g. Firebase Storage), plays inline and autoplays
 *   instagram: reel embed; Instagram doesn't allow autoplay and its play button opens instagram.com
 */
export function videoSource(url) {
  const u = String(url || "").trim();
  let m = u.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (m) return { kind: "youtube", id: m[1],
    src: `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1` };
  m = u.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/);
  if (m) return { kind: "instagram", src: `https://www.instagram.com/reel/${m[1]}/embed/` };
  if (/^https:\/\/\S+\.(mp4|webm|mov)(\?\S*)?$/i.test(u) || /^https:\/\/firebasestorage\.googleapis\.com\/\S+/.test(u))
    return { kind: "file", src: u };
  return null;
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
