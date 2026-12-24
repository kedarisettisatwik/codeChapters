/* The animated home banner: plays the scenes from scenes.js one after another. */
import { icon } from "../icons.js";
import { cl, raw, out, io } from "./scenes.js";

/** items: a scene from SCENES plus { title, text, eyebrow, main: { label, icon, href, external }, more: { label, href } } */
export const heroBanner = () => `
  <section class="hb" aria-label="Featured courses">
    <div class="hb-in">
      <div class="hb-text">
        <div class="hb-copy"><p class="mono"></p><h1></h1><p class="lede"></p></div>
        <div class="actions"><a class="btn small primary"></a><a class="btn small"></a></div>
      </div>
      <div class="hb-art" aria-hidden="true">
        <div class="hb-stage">
          <svg class="hb-scene" viewBox="0 0 720 450"></svg>
          <svg class="hb-mark" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M10 8 3.5 16 10 24"/><path d="M22 8l6.5 8-6.5 8"/>
            <path stroke="none" fill="var(--accent)" d="M13 10.5v11a1 1 0 0 0 1.5.86l8.6-5.5a1 1 0 0 0 0-1.72l-8.6-5.5A1 1 0 0 0 13 10.5z"/>
          </svg>
        </div>
        <div class="hb-code"><div class="hb-file"><span></span><span></span></div><div></div><div></div><div></div></div>
      </div>
    </div>
  </section>`;

export function startHero(root, items) {
  const $ = (q) => root.querySelector(q);
  const copy = $(".hb-copy"), [eyebrow, h1, text] = copy.children, [main, more] = $(".actions").children;
  const scene = $(".hb-scene"), [left, right, play] = $(".hb-mark").children;
  const [head, ...lines] = $(".hb-code").children;

  function enter(s) {
    root.style.setProperty("--hb-bg", s.bg);
    root.style.setProperty("--hb-ac", s.ac);
    eyebrow.textContent = s.eyebrow; h1.textContent = s.title; text.textContent = s.text;
    main.innerHTML = icon(s.main.icon, 16); main.append(s.main.label); main.href = s.main.href;
    main.target = s.main.external ? "_blank" : ""; main.rel = "noopener";
    more.textContent = s.more.label; more.href = s.more.href;
    head.children[0].textContent = s.file; head.children[1].textContent = s.note;
  }

  function draw(s, l) {
    // The logo's brackets close over the scene, then open on the next one.
    const shut = Math.max(1 - io(l, .12, .7), io(l, s.len - .55, s.len - .05)), far = (1 - shut) * 78;
    const seen = Math.min(out(l, .1, .6), 1 - raw(l, s.len - .3, s.len));
    copy.style.opacity = seen;
    copy.style.transform = `translateY(${(1 - seen) * 14}px)`;
    scene.innerHTML = s.draw(l);
    scene.style.clipPath = `inset(0 ${shut * 50}%)`;
    left.setAttribute("transform", `translate(${-far} 0)`);
    right.setAttribute("transform", `translate(${far} 0)`);
    left.style.opacity = right.style.opacity = cl(shut * 5);
    play.setAttribute("transform", `translate(17 16) scale(${io(shut, .7, 1)}) translate(-17 -16)`);
    const step = s.at.filter((t) => l >= t).length - 1, run = step === 3 ? 1 : step;
    let typed = Math.floor(raw(l, .2, 1.3) * s.code.join("").length);
    lines.forEach((el, n) => {
      el.textContent = (n === run ? "› " : "  ") + s.code[n].slice(0, Math.max(0, typed));
      el.className = n === run ? "on" : "";
      typed -= s.code[n].length;
    });
  }

  let i = 0, l = 0, last = 0;
  enter(items[0]);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return draw(items[0], 7.8); // one finished, still scene
  requestAnimationFrame(function tick(now) {
    if (!root.isConnected) return; // left the page
    if (scrollY < root.offsetTop + root.offsetHeight) { // rest while scrolled out of view
      l += last ? Math.min(.1, (now - last) / 1000) : 0;
      if (l >= items[i].len) { i = (i + 1) % items.length; l = 0; enter(items[i]); }
      draw(items[i], l);
    }
    last = now;
    requestAnimationFrame(tick);
  });
}
