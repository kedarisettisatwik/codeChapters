/*
 * Landing hero character: a boy coding at a laptop. Pure SVG + CSS animation
 * (head bob, blink, typing hands, code chips floating up, mug steam) and a speech
 * bubble that cycles short status lines. Styles live in style.css under ".boy".
 */
const LINES = ["Recording episode 1…", "Editing reels…", "Writing season 1…", "First chapters coming soon"];
const CHIPS = ["{ }", "</>", "=>", "( )", ";", "#"];

export const boy = () => `
  <div class="boy" aria-label="Animated character coding on a laptop">
    <div class="bubble" aria-live="polite"><span id="boyLine">${LINES[0]}</span></div>
    <svg viewBox="0 0 480 440" role="img" aria-hidden="true">

      <g class="chips">
        ${CHIPS.map((c, i) => `<g class="chip" style="--i:${i};--x:${[-70, 40, -20, 70, -50, 10][i]}px">
          <rect x="${222 - 4}" y="250" width="${c.length * 9 + 18}" height="26" rx="7" fill="var(--s2)" stroke="var(--line-2)"/>
          <text x="${222 + 5}" y="268" class="chip-t"${i === 1 ? ' fill="var(--accent)"' : ""}>${c.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text></g>`).join("")}
      </g>

      <rect x="150" y="190" width="180" height="170" rx="34" fill="var(--s2)"/>

      <g class="body">
        <path d="M146 352c0-70 40-108 94-108s94 38 94 108z" fill="#7a2430"/>
        <path d="M218 244l22 30 22-30-8-4-14 16-14-16z" fill="#5e1b25"/>
        <circle cx="240" cy="296" r="3" fill="#5e1b25"/><circle cx="240" cy="318" r="3" fill="#5e1b25"/>
        <rect x="226" y="214" width="28" height="34" rx="8" fill="#74452c"/>
      </g>

      <g class="head">
        <circle cx="188" cy="176" r="11" fill="#8d5a3b"/><circle cx="292" cy="176" r="11" fill="#8d5a3b"/>
        <ellipse cx="240" cy="170" rx="52" ry="58" fill="#8d5a3b"/>
        <path d="M196 196c6 22 24 34 44 34s38-12 44-34c-4 26-22 42-44 42s-40-16-44-42z" fill="#2a1712" opacity=".35"/>
        <ellipse cx="240" cy="176" rx="46" ry="50" fill="var(--accent)" class="glow"/>
        <path d="M186 162c-6-48 24-72 56-70 34-2 60 24 52 70-6-18-18-28-30-26-10-10-30-12-44-2-14-4-28 10-34 28z" fill="#1b1311"/>
        <path d="M214 98c4-10 14-16 22-14-6 4-8 10-8 16zM246 94c8-8 20-8 28-2-8 0-14 4-18 10z" fill="#1b1311"/>
        <path d="M206 150l20-4M254 146l20 4" stroke="#1b1311" stroke-width="4" stroke-linecap="round"/>
        <g class="eyes"><circle cx="218" cy="170" r="4.5" fill="#111"/><circle cx="262" cy="170" r="4.5" fill="#111"/></g>
        <g fill="rgba(255,255,255,.08)" stroke="#111" stroke-width="4">
          <rect x="200" y="156" width="34" height="26" rx="8"/><rect x="246" y="156" width="34" height="26" rx="8"/>
        </g>
        <path d="M234 166h12" stroke="#111" stroke-width="4"/>
        <path class="glint" d="M206 162l8-4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M222 200q18 14 36 0" fill="none" stroke="#3a1d14" stroke-width="4" stroke-linecap="round"/>
      </g>


      <rect x="138" y="262" width="204" height="76" rx="10" fill="#26262a"/>
      <rect x="138" y="262" width="204" height="3" rx="1.5" fill="rgba(255,255,255,.18)"/>
      <g transform="translate(224 284) scale(1)">
        <path d="M10 8 3.5 16 10 24M22 8l6.5 8-6.5 8" fill="none" stroke="#ededef" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M13 10.5v11a1 1 0 0 0 1.5.86l8.6-5.5a1 1 0 0 0 0-1.72l-8.6-5.5A1 1 0 0 0 13 10.5z" fill="var(--accent)"/>
      </g>
      <rect x="112" y="336" width="256" height="10" rx="5" fill="#3a3a40"/>
      <rect x="40" y="346" width="400" height="14" rx="7" fill="var(--s3)"/>

      <g class="mug">
        <path d="M410 306h10a12 12 0 0 1 0 24h-10" fill="none" stroke="var(--accent)" stroke-width="6"/>
        <rect x="374" y="298" width="38" height="48" rx="8" fill="var(--accent)"/>
        <path class="steam" d="M384 290c-6-8 6-12 0-22" /><path class="steam s2" d="M398 290c-6-8 6-12 0-22" />
      </g>
    </svg>
  </div>`;

/** Cycles the speech bubble. Stops once the bubble leaves the page. */
export function runBoy(root) {
  const line = root.querySelector("#boyLine");
  if (!line || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let i = 0;
  const t = setInterval(() => {
    if (!line.isConnected) return clearInterval(t);
    line.classList.add("out");
    setTimeout(() => { i = (i + 1) % LINES.length; line.textContent = LINES[i]; line.classList.remove("out"); }, 250);
  }, 2800);
}
