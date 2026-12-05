/*
 * Instagram card effects: parallax layers that follow the pointer, and a blast of
 * code pieces from the photo when it's tapped. Pieces fall with gravity, pile up at the
 * bottom of the card, can be pushed with the pointer, and fade away after a while.
 * Everything stops once the card leaves the page.
 */
const PIECES = ["{ }", "</>", "=>", ";", "( )", "#", "♥", "&&", "[ ]"];
const LIFE = 9000; // ms a piece stays before fading
const MAX = 20;    // most pieces on the card at once; the oldest go first

export function startIgFx(card) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canvas = card.querySelector(".ig-fx");
  const layers = [...card.querySelectorAll("[data-d]")];
  const photo = card.querySelector("[data-blast]");
  const ctx = canvas.getContext("2d");
  const ptr = { x: -999, y: -999, in: false };
  let w = 0, h = 0, px = 0, py = 0;
  const bodies = [];

  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1), r = card.getBoundingClientRect();
    w = r.width; h = r.height; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  addEventListener("resize", size);

  card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; ptr.in = true;
  });
  card.addEventListener("pointerleave", () => { ptr.in = false; ptr.x = ptr.y = -999; });

  photo.addEventListener("click", () => {
    if (reduce) return;
    const r = card.getBoundingClientRect(), b = photo.getBoundingClientRect();
    const x = b.left - r.left + b.width / 2, y = b.top - r.top + b.height / 2, now = performance.now();
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, s = 5 + Math.random() * 7, t = PIECES[(Math.random() * PIECES.length) | 0];
      bodies.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 14 + Math.random() * 5, t, heart: t === "♥", born: now });
    }
    bodies.splice(0, Math.max(0, bodies.length - MAX));
    photo.animate([{ transform: "scale(1)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" });
  });

  const step = (now) => {
    if (!card.isConnected) return removeEventListener("resize", size);
    requestAnimationFrame(step);
    if (document.hidden) return;

    // Parallax: ease toward the pointer, each layer by its own depth.
    const tx = ptr.in ? ptr.x / w - 0.5 : 0, ty = ptr.in ? ptr.y / h - 0.5 : 0;
    px += (tx - px) * 0.08; py += (ty - py) * 0.08;
    if (!reduce) layers.forEach((l) => { const d = +l.dataset.d; l.style.transform = `translate(${px * d * 40}px, ${py * d * 30}px)`; });

    if (!bodies.length) { ctx.clearRect(0, 0, w, h); return; }
    for (const b of bodies) {
      b.vy += 0.35; b.vx *= 0.995; b.vy *= 0.995;
      const dx = b.x - ptr.x, dy = b.y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000 && d2 > 1) { const d = Math.sqrt(d2), f = ((95 - d) / 95) * 1.6; b.vx += (dx / d) * f; b.vy += (dy / d) * f; }
      b.x += b.vx; b.y += b.vy;
      if (b.y > h - b.r) { b.y = h - b.r; b.vy *= -0.35; b.vx *= 0.9; }
      if (b.x < b.r) { b.x = b.r; b.vx *= -0.5; }
      if (b.x > w - b.r) { b.x = w - b.r; b.vx *= -0.5; }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = a.r + b.r;
      if (d > 0 && d < m) {
        const o = (m - d) / 2, nx = dx / d, ny = dy / d;
        a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) { const k = rv * 0.6; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; }
      }
    }
    for (let i = bodies.length - 1; i >= 0; i--) if (now - bodies[i].born > LIFE + 800) bodies.splice(i, 1);

    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "500 12px JetBrains Mono, monospace";
    for (const b of bodies) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (LIFE + 800 - (now - b.born)) / 800));
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.heart ? "#ff6a45" : "#222226"; ctx.fill();
      ctx.strokeStyle = "rgba(237,237,239,.14)"; ctx.stroke();
      ctx.fillStyle = b.heart ? "#111113" : "#a1a1a8"; ctx.fillText(b.t, b.x, b.y + 1);
    }
    ctx.globalAlpha = 1;
  };
  requestAnimationFrame(step);
}
