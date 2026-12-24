/*
 * The animated home banner: one short scene per course, played one after another.
 * Every frame is computed from the time `l` (seconds into the scene), so nothing can drift out of sync.
 */
import { icon } from "../icons.js";

const cl = (x) => Math.max(0, Math.min(1, x));
const raw = (l, a, b) => cl((l - a) / (b - a));
const out = (l, a, b) => 1 - Math.pow(1 - raw(l, a, b), 3);
const io = (l, a, b) => { const x = raw(l, a, b); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const bump = (l, a, b) => Math.sin(Math.PI * raw(l, a, b));
const mix = (a, b, p) => a + (b - a) * p;
const tr = (x, y, s = 1, r = 0) => 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') rotate(' + r.toFixed(2) + ') scale(' + s.toFixed(3) + ')';
const along = (pts, u) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = cl(u) * seg.reduce((a, b) => a + b, 0), i = 0;
  while (i < seg.length - 1 && d > seg[i]) d -= seg[i++];
  const k = cl(d / seg[i]);
  return [mix(pts[i][0], pts[i + 1][0], k), mix(pts[i][1], pts[i + 1][1], k)];
};
// keyframes [time, x, y, opacity]
const keys = (l, ks) => {
  if (l <= ks[0][0]) return ks[0].slice(1);
  for (let i = 1; i < ks.length; i++) if (l < ks[i][0]) { const p = io(l, ks[i - 1][0], ks[i][0]); return [1, 2, 3].map((n) => mix(ks[i - 1][n], ks[i][n], p)); }
  return ks[ks.length - 1].slice(1);
};

const oopsAt = (l) => ({
  cls: tr(360, 80, out(l, .3, .8) * (1 + .06 * [0, 1, 2].reduce((m, i) => m + bump(l, 1.5 + i * .55, 1.9 + i * .55), 0))),
  line: 1 - io(l, 3.6, 4.5),
  objs: ['Circle', 'Square', 'Triangle'].map((name, i) => {
    const p = io(l, 1.6 + i * .55, 2.4 + i * .55), h = 5.4 + i * .7, f = io(l, h, h + .5), a = bump(l, h, h + .8);
    return { name, at: tr(mix(360, 140 + i * 220, p), mix(100, 322, p), mix(.2, 1, p)), op: raw(l, 1.6 + i * .55, 1.7 + i * .55),
      act: [tr(0, 0, 1 + .22 * a), tr(0, 0, 1, 90 * io(l, h, h + .8)), tr(0, -44 * a, 1, 360 * io(l, h, h + .8))][i],
      c: i === 0, q: i === 1, t: i === 2, f, fr: 60 * f, fh: 110 * f, fy: 55 - 110 * f };
  }),
  calls: [0, 1, 2].filter((i) => l > 4.9 + i * .7 && l < 5.42 + i * .7).map((i) => {
    const q = along([[360, 142], [360, 205], [140 + i * 220, 205], [140 + i * 220, 262]], raw(l, 4.9 + i * .7, 5.42 + i * .7)); return { x: q[0], y: q[1] };
  }),
});

const VAL = [3, 7, 11, 15, 18, 23, 27, 31, 36, 42, 47, 55, 61, 70, 78], SLOT = [9, 4, 12, 1, 14, 7, 2, 11, 0, 6, 13, 3, 10, 5, 8];
const dsaAt = (l) => {
  const T = [3.4, 4.7, 6.1], M = [7, 11, 9], step = l < T[1] ? 0 : l < T[2] ? 1 : 2;
  const cut = [io(l, T[1] - .3, T[1] + .2), io(l, T[2] - .3, T[2] + .2)], found = out(l, 6.5, 6.9);
  const lo = 8 * cut[0], hi = 14 - 4 * cut[1], hop = [io(l, T[1] - .1, T[1] + .4), io(l, T[2] - .1, T[2] + .4)];
  const top = (i) => 390 - 40 - VAL[i] * 3.6;
  return {
    bars: VAL.map((v, i) => {
      const p = io(l, .9 + i * .09, 1.7 + i * .09), x = 30 + 44 * mix(SLOT[i], i, p), h = (40 + v * 3.6) * out(l, .2 + SLOT[i] * .03, .8 + SLOT[i] * .03);
      const dim = 1 - .8 * (i < 8 ? cut[0] : i > 10 ? cut[1] : i === 9 ? 0 : found), y = 390 - h - (i === 9 ? 14 * bump(l, 6.5, 7) : 0);
      return { v, x, to: p > 0 && p < 1 ? 0 : 1, cx: x + 17, y, h: Math.max(0, h), op: dim, fill: l > T[0] && i === M[step] ? '#b6e64c' : '#6f8f2b' };
    }),
    rx: 30 + 44 * lo, rw: 44 * (hi - lo) + 34, ro: raw(l, 3, 3.3),
    lens: tr(47 + 44 * mix(mix(7, 11, hop[0]), 9, hop[1]), mix(mix(top(7), top(11), hop[0]), top(9), hop[1]) - 14 * found, 1 + .25 * found), lo: raw(l, 3.3, 3.5),
    lab: ['31 < 42', '55 > 42', l > 6.5 ? 'found' : '42 = 42'][step],
  };
};

const N = { A: [200, 230], B: [310, 110], C: [310, 350], D: [440, 110], E: [440, 350], F: [540, 230] };
const WAY = ['ABEF', 'ACEF', 'ABDF', 'ACDF', 'ABDF'], DUR = [2.9, 1.8, 3.1, 1.9, 2.1];
const netsAt = (l) => {
  const pk = 'HELLO'.split('').map((ch, i) => {
    const y = 57 + i * 80, a = 1.6 + i * .45, u = io(l, a, a + DUR[i]);
    const p = along([[47, y], [100, 230], ...WAY[i].split('').map((k) => N[k]), [620, 230], [673, y]], u);
    return { ch, x: p[0], y: p[1], at: tr(p[0], p[1] - 14 * bump(l, 6.5 + i * .12, 7 + i * .12), out(l, .3 + i * .1, .7 + i * .1)), fill: u === 1 ? '#c9fff0' : '#4fd1b0' };
  });
  return { pk, slots: [20, 646].flatMap((x) => [0, 1, 2, 3, 4].map((i) => ({ x, y: 30 + i * 80 }))),
    nodes: Object.values(N).map(([x, y]) => { const near = cl(1 - Math.min(...pk.map((p) => Math.hypot(p.x - x, p.y - y))) / 50); return { x, y, r: 20, fill: near > .3 ? '#3f9883' : '#2f6b5e' }; }) };
};

const jsAt = (l) => {
  const K = [
    ['log(1)', '#f2d53c', [[.8, 140, 10, 0], [1.2, 140, 235, 1], [1.7, 140, 235, 1], [2.2, 254, 384, 0]]],
    ['timer 0 ms', '#ff9d6b', [[2.4, 140, 10, 0], [2.8, 140, 235, 1], [3.1, 140, 235, 1], [3.5, 360, 40, 1], [3.9, 580, 235, 1], [5.9, 580, 235, 1], [6.4, 360, 300, 1], [6.9, 140, 235, 1], [7.3, 140, 235, 1], [7.8, 478, 384, 0]]],
    ['log(3)', '#f2d53c', [[4.1, 140, 10, 0], [4.5, 140, 235, 1], [5, 140, 235, 1], [5.5, 366, 384, 0]]],
  ];
  return {
    ring: tr(360, 165, 1, 24 * l + 300 * io(l, 5.6, 7)),
    blocks: K.map(([name, fill, k], i) => { const p = keys(l, k); return { name: i === 1 && l > 5.9 ? 'log(2)' : name, fill, at: tr(p[0], p[1]), op: p[2] }; }),
    slots: [[1, 2.05], [3, 5.35], [2, 7.65]].map(([v, t], i) => { const p = out(l, t, t + .35); return { v, x: 210 + i * 112, cx: 254 + i * 112, ty: 401 + 20 * (1 - p), op: p, fill: p > 0 ? '#f2d53c' : '#2a2406' }; }),
  };
};

const sysAt = (l) => {
  const Y = [225, 80, 370], hot = io(l, .9, 3), cool = io(l, 4.4, 5.8), on = out(l, 3.5, 4.1);
  const load = [mix(8, 100, hot) - 67 * cool, 33 * cool, 33 * cool];
  const dots = [];
  for (let i = 0; i < 80; i++) {
    const a = .4 + i * .11, u = (l - a) / 1.2; if (u <= 0 || u >= 1) continue;
    const s = a > 3.6 ? i % 3 : 0, p = along([[-10, 30 + ((i * 137) % 390)], [330, 225], [490, Y[s]]], u); dots.push({ x: p[0], y: p[1] });
  }
  return { dots, lb: tr(330, 225, on), srv: Y.map((y, i) => {
    const shake = i ? 0 : 5 * Math.sin(l * 60) * hot * (1 - io(l, 3.6, 4.4)) * (load[0] > 80 ? 1 : 0), v = Math.round(load[i]);
    return { name: 's' + (i + 1), pct: v + '%', w: 1.14 * load[i], bar: v > 80 ? '#fff' : '#ff9385', fill: v > 80 ? '#d8392f' : '#6b2a2b', at: tr(i ? mix(800, 580, on) : 580 + shake, y), op: i ? on : 1 };
  }) };
};

const drawOops = (l) => {
  const o = oopsAt(l);
  return `
<path d="M360 150V205M140 250V205H580V250M360 205V250" pathLength="1" stroke-dasharray="1" stroke-dashoffset="${o.line}" fill="none" stroke="#7f6bc4" stroke-width="3"></path>
${o.objs.map((b) => `
<g transform="${b.at}" opacity="${b.op}">
<g transform="${b.act}">
${b.c ? `<circle r="60" fill="#1d1538" stroke="#a98bff" stroke-width="4"></circle><circle r="${b.fr}" fill="#a98bff"></circle>` : ""}
${b.q ? `<rect x="-55" y="-55" width="110" height="110" rx="6" fill="#1d1538" stroke="#ff8a6b" stroke-width="4"></rect><rect x="-55" y="${b.fy}" width="110" height="${b.fh}" rx="6" fill="#ff8a6b"></rect>` : ""}
${b.t ? `<path d="M0-62 66 54H-66Z" fill="#1d1538" stroke="#f3eaff" stroke-width="4" stroke-linejoin="round"></path><path d="M0-62 66 54H-66Z" fill="#f3eaff" opacity="${b.f}"></path>` : ""}
</g>
<text y="106" text-anchor="middle" font-size="23" fill="#d9cfff">${b.name}</text>
</g>
`).join("")}
<g transform="${o.cls}">
<rect x="-125" y="-62" width="250" height="124" rx="10" fill="#a98bff"></rect>
<text x="-103" y="-22" font-size="23" font-weight="500" fill="#1d1538">class Shape</text>
<path d="M-125 0H125" stroke="#1d1538" stroke-width="3"></path>
<text x="-103" y="37" font-size="20" fill="#1d1538">draw()</text>
</g>
${o.calls.map((k) => `<circle cx="${k.x}" cy="${k.y}" r="10" fill="#fff"></circle>`).join("")}`;
};

const drawDsa = (l) => {
  const d = dsaAt(l);
  return `
<text x="30" y="62" font-size="34" font-weight="500" fill="#eaf5cf">find 42</text>
${d.bars.map((b) => `<g opacity="${b.op}"><rect x="${b.x}" y="${b.y}" width="34" height="${b.h}" rx="4" fill="${b.fill}"></rect><text x="${b.cx}" y="418" text-anchor="middle" font-size="20" fill="#eaf5cf" opacity="${b.to}">${b.v}</text></g>`).join("")}
<rect x="${d.rx}" y="430" width="${d.rw}" height="6" rx="3" fill="#b6e64c" opacity="${d.ro}"></rect>
<g transform="${d.lens}" opacity="${d.lo}"><rect x="-54" y="-44" width="108" height="34" rx="6" fill="#eaf5cf"></rect><path d="M-8-11H8L0-2Z" fill="#eaf5cf"></path><text y="-21" text-anchor="middle" font-size="21" font-weight="500" fill="#1b2509">${d.lab}</text></g>`;
};

const drawNets = (l) => {
  const n = netsAt(l);
  return `
<path d="M80 230H200M200 230 310 110 440 110 540 230M200 230 310 350 440 350 540 230M310 110 440 350M310 350 440 110M540 230H640" fill="none" stroke="#2f6b5e" stroke-width="4"></path>
${n.nodes.map((b) => `<circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="${b.fill}"></circle>`).join("")}
${n.slots.map((b) => `<rect x="${b.x}" y="${b.y}" width="54" height="54" rx="8" fill="#0a2620" stroke="#4fd1b0" stroke-width="2"></rect>`).join("")}
${n.pk.map((b) => `<g transform="${b.at}"><rect x="-23" y="-23" width="46" height="46" rx="6" fill="${b.fill}"></rect><text y="9" text-anchor="middle" font-size="26" font-weight="500" fill="#0a2620">${b.ch}</text></g>`).join("")}
<text x="47" y="438" text-anchor="middle" font-size="21" fill="#bfeee1">you</text><text x="673" y="438" text-anchor="middle" font-size="21" fill="#bfeee1">server</text>`;
};

const drawJs = (l) => {
  const j = jsAt(l);
  return `
<path d="M50 70V270H230V70M490 70V270H670V70" fill="none" stroke="#a8912a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"></path>
<text x="140" y="302" text-anchor="middle" font-size="21" fill="#f6ecb8">call stack</text><text x="580" y="302" text-anchor="middle" font-size="21" fill="#f6ecb8">queue</text>
<g transform="${j.ring}"><path d="M-58 0A58 58 0 0 1 48-32M58 0A58 58 0 0 1-48 32" fill="none" stroke="#f2d53c" stroke-width="12"></path><path d="M62-41 34-23 61-12ZM-62 41-34 23-61 12Z" fill="#f2d53c"></path></g>
${j.slots.map((b) => `<rect x="${b.x}" y="340" width="88" height="88" rx="10" fill="${b.fill}" stroke="#a8912a" stroke-width="3"></rect><text x="${b.cx}" y="${b.ty}" text-anchor="middle" font-size="48" font-weight="500" fill="#2a2406" opacity="${b.op}">${b.v}</text>`).join("")}
<text x="50" y="391" font-size="21" fill="#f6ecb8">console</text>
${j.blocks.map((b) => `<g transform="${b.at}" opacity="${b.op}"><rect x="-74" y="-25" width="148" height="50" rx="7" fill="${b.fill}"></rect><text y="7" text-anchor="middle" font-size="22" font-weight="500" fill="#2a2406">${b.name}</text></g>`).join("")}`;
};

const drawSys = (l) => {
  const y = sysAt(l);
  return `
${y.dots.map((b) => `<circle cx="${b.x}" cy="${b.y}" r="8" fill="#ffd9d2"></circle>`).join("")}
<g transform="${y.lb}"><rect x="-50" y="-50" width="100" height="100" rx="10" transform="rotate(45)" fill="#ff7a6b"></rect><text y="-4" text-anchor="middle" font-size="18" font-weight="500" fill="#2e0f10">load</text><text y="18" text-anchor="middle" font-size="18" font-weight="500" fill="#2e0f10">balancer</text></g>
${y.srv.map((b) => `<g transform="${b.at}" opacity="${b.op}"><rect x="-75" y="-50" width="150" height="100" rx="10" fill="${b.fill}"></rect><text x="-57" y="-14" font-size="22" font-weight="500" fill="#fff">${b.name}</text><text x="57" y="-14" text-anchor="end" font-size="22" fill="#fff">${b.pct}</text><rect x="-57" y="10" width="114" height="18" rx="4" fill="#2e0f10"></rect><rect x="-57" y="10" width="${b.w}" height="18" rx="4" fill="${b.bar}"></rect></g>`).join("")}`;
};

// at = second at which each code line starts running; the 4th value goes back to line 2 (the JS timer callback)
export const SCENES = [
  { id: "oops", len: 9, bg: "#1d1538", ac: "#b9a1ff", file: "shapes.cpp", note: "one call, three answers",
    code: ['class Shape { virtual void draw(); };', 'vector<Shape*> s{&cir, &sq, &tri};', 'for (auto x : s) x->draw();'], at: [0, 1.5, 4.9], draw: drawOops },
  { id: "dsa", len: 9, bg: "#1b2509", ac: "#b6e64c", file: "search.cpp", note: "15 numbers, found in 3 looks",
    code: ['sort(a.begin(), a.end());', 'int mid = (lo + hi) / 2;', 'if (a[mid] == 42) return mid;'], at: [0, 3.2, 6.1], draw: drawDsa },
  { id: "computer-networks", len: 9, bg: "#0a2620", ac: "#4fd1b0", file: "client.py", note: "different roads, same message",
    code: ['s.connect(("server", 80))', 's.sendall(b"HELLO")', 'conn.recv(5)  # b"HELLO"'], at: [0, 1.5, 6], draw: drawNets },
  { id: "javascript", len: 10, bg: "#2a2406", ac: "#f2d53c", file: "loop.js", note: "zero ms still waits its turn",
    code: ['console.log(1);', 'setTimeout(() => console.log(2), 0);', 'console.log(3);'], at: [0, 2.4, 4.1, 5.9], draw: drawJs },
  { id: "system-design", len: 9, bg: "#2e0f10", ac: "#ff9385", file: "nginx.conf", note: "same traffic, split three ways",
    code: ['upstream app { server s1;', '  server s2; server s3; }', 'proxy_pass http://app;'], at: [0, 3.5, 5], draw: drawSys },
];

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
