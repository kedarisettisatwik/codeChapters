/*
 * Background particles: faint dots and code glyphs drifting upward behind the page.
 * Hidden on the player, paused when the tab is hidden, off for reduced motion.
 */
const GLYPHS = ["{", "}", "<", "/>", ";", "()", "=>", "#"];

export function startParticles() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "particles";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const ctx = c.getContext("2d");
  let w = 0, h = 0, dpr = 1, parts = [];
  const mouse = { x: -999, y: -999 };

  const make = (y) => {
    const glyph = Math.random() < 0.22;
    return {
      x: Math.random() * w, y: y ?? Math.random() * h,
      vy: -(0.08 + Math.random() * 0.22), vx: (Math.random() - 0.5) * 0.08,
      r: 0.6 + Math.random() * 1.4, a: 0.12 + Math.random() * 0.3,
      g: glyph ? GLYPHS[(Math.random() * GLYPHS.length) | 0] : null,
      warm: Math.random() < 0.15,
      ph: Math.random() * Math.PI * 2,
    };
  };

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const widthChanged = innerWidth !== w;
    w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 22000));
    if (widthChanged) parts = Array.from({ length: n }, () => make()); // mobile URL bar only changes height
  }

  let last = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden || document.body.classList.contains("watching") || t - last < 30) return; // ~30fps is plenty
    last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.font = "500 12px JetBrains Mono, monospace";
    for (const p of parts) {
      p.x += p.vx + Math.sin(t / 2400 + p.ph) * 0.06;
      p.y += p.vy;
      // Ease away from the pointer a little.
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { p.x += dx / 300; p.y += dy / 300; }
      if (p.y < -20) Object.assign(p, make(h + 10));
      const tw = 0.75 + 0.25 * Math.sin(t / 900 + p.ph);
      ctx.globalAlpha = p.a * tw * (p.g ? 0.6 : 1);
      ctx.fillStyle = p.warm ? "#ff6a45" : "#ededef";
      if (p.g) ctx.fillText(p.g, p.x, p.y);
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    }
  }

  addEventListener("resize", size);
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  size();
  requestAnimationFrame(frame);
}
