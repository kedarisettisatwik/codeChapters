/*
 * The banner's scenes, one per course. Every frame is computed from the time `l` (seconds into the scene),
 * so nothing can drift out of sync. Drawings are SVG inside a 720 x 450 box.
 */
export const cl = (x) => Math.max(0, Math.min(1, x));
export const raw = (l, a, b) => cl((l - a) / (b - a));
export const out = (l, a, b) => 1 - Math.pow(1 - raw(l, a, b), 3);
export const io = (l, a, b) => { const x = raw(l, a, b); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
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

/* ---------- Blockchain: tampering with one block breaks the chain ---------- */
const HASH = ["8f3a", "2d90", "b7c4"], HEX = "0123456789abcdef";
const drawChain = (l) => {
  const bad = io(l, 5, 5.5), snap = out(l, 5.7, 6.2);
  const blocks = [0, 1, 2].map((i) => {
    const t = .5 + i * 1.3, mined = l > t + .9, hit = i && snap;
    const hash = i === 0 && l > 5.2 ? "c71e" : mined ? HASH[i] : HASH[i].replace(/./g, (_, k) => HEX[(Math.floor(l * 22) * (k + 3) + k * 5) % 16]);
    const fill = l > 5.2 && (i === 0 || snap > .3) ? "#e5573f" : mined ? "#f5b942" : "#8f6c22";
    return `<g transform="${tr(125 + i * 235 + (hit ? 10 * snap : 0), 200 + (hit ? (i === 1 ? 26 : 44) * snap : 0), out(l, t - .2, t + .3), hit ? (i === 1 ? 5 : -4) * snap : 0)}">
      <rect x="-95" y="-105" width="190" height="210" rx="12" fill="${fill}"/>
      <text x="-75" y="-66" font-size="24" font-weight="500" fill="#2a1d06">block ${i + 1}</text>
      <rect x="-79" y="-46" width="158" height="44" rx="6" fill="#2a1d06"/>
      <text x="-67" y="-17" font-size="21" fill="#ffe9bd">${i === 0 && bad > .5 ? "pay 500" : ["pay 5", "pay 12", "pay 3"][i]}</text>
      <text x="-75" y="36" font-size="20" fill="#2a1d06">prev ${i ? HASH[i - 1] : "0000"}</text>
      <text x="-75" y="74" font-size="20" font-weight="500" fill="#2a1d06">hash ${hash}</text></g>`;
  });
  const links = [0, 1].map((i) => {
    const p = out(l, 1.7 + i * 1.3, 2.1 + i * 1.3), gone = i === 0 ? snap : 0;
    return `<g transform="${tr(242 + i * 235, 200 + (i ? 35 * snap : 0) + 150 * gone, 1, 60 * gone)}" opacity="${p * (1 - gone)}"><rect x="-26" y="-9" width="52" height="18" rx="9" fill="#ffe9bd"/></g>`;
  });
  return blocks.join("") + links.join("") + `<text x="360" y="420" text-anchor="middle" font-size="24" fill="${snap ? "#ff9d8a" : "#ffe9bd"}" opacity="${snap || raw(l, 4, 4.2) * (1 - raw(l, 4.8, 5))}">${snap ? "block 2 no longer matches" : "chain valid"}</text>`;
};

/* ---------- Cloud Computing: servers come and go with the traffic ---------- */
const drawCloud = (l) => {
  const load = (k) => .1 + .86 * Math.exp(-Math.pow((k - 14) / 6, 2)), now = 27 * raw(l, .9, 8);
  const want = (k) => Math.ceil(load(k) * 6);
  const bars = Array.from({ length: 28 }, (_, k) => { const h = 100 * load(k) * out(now, k - .5, k + .5); return `<rect x="${34 + k * 23.5}" y="${430 - h}" width="17" height="${h}" rx="3" fill="${Math.abs(k - now) < .8 ? "#e3f0ff" : "#3f6da3"}"/>`; });
  const tiles = Array.from({ length: 6 }, (_, n) => {
    let p = 0; // how far this server is switched on, following the traffic
    for (let k = 0; k < 28; k++) if (now >= k) p = want(k) > n ? Math.max(p, out(now, k, k + .8)) : Math.min(p, 1 - out(now, k, k + .8));
    const x = 252 + (n % 3) * 108, y = 146 + Math.floor(n / 3) * 76;
    return `<rect x="${x - 44}" y="${y - 28}" width="88" height="56" rx="8" fill="none" stroke="#5f8fc9" stroke-width="2"/>
      <g transform="${tr(x, y, .4 + .6 * p)}" opacity="${p}"><rect x="-44" y="-28" width="88" height="56" rx="8" fill="#0c1d33"/><text x="-30" y="7" font-size="20" fill="#e3f0ff">vm${n + 1}</text><circle cx="28" cy="0" r="6" fill="#8be0a4"/></g>`;
  });
  return `<g transform="${tr(360, 180, out(l, .1, .7))}"><path transform="translate(-360 -180)" d="M205 276C120 276 92 236 100 196C106 160 140 140 172 144C180 84 236 44 300 50C340 12 430 10 470 62C540 52 588 98 584 148C630 156 648 192 636 226C628 258 596 276 556 276Z" fill="#8ec1ff"/></g>
    <g opacity="${raw(l, .6, .9)}">${tiles.join("")}</g>${bars.join("")}<text x="34" y="318" font-size="20" fill="#cfe3ff">traffic</text>`;
};

/* ---------- DBMS: a join pairs up matching rows ---------- */
const drawJoin = (l) => {
  const L = [[1, "Asha"], [2, "Ravi"], [3, "Meera"], [4, "Kabir"]], R = [[3, 91], [1, 84], [5, 77], [2, 68]];
  const y = (r) => 146 + r * 56, table = (x, w, name, a, b, t) => `<g opacity="${raw(l, t, t + .4)}"><text x="${x}" y="48" font-size="22" font-weight="500" fill="#dfe2ff">${name}</text>
    <rect x="${x}" y="66" width="${w}" height="44" rx="6" fill="#9aa5ff"/><text x="${x + 14}" y="95" font-size="20" fill="#15183d">${a}</text><text x="${x + w - 14}" y="95" text-anchor="end" font-size="20" fill="#15183d">${b}</text></g>`;
  const row = (x, w, a, b, r, t, on, dim) => `<g opacity="${raw(l, t + r * .1, t + .3 + r * .1) * (1 - .7 * dim)}"><rect x="${x}" y="${y(r) - 24}" width="${w}" height="48" rx="6" fill="${on ? "#5663d6" : "#262b63"}"/>
    <text x="${x + 14}" y="${y(r) + 7}" font-size="21" fill="#fff">${a}</text><text x="${x + w - 14}" y="${y(r) + 7}" text-anchor="end" font-size="21" fill="#fff">${b}</text></g>`;
  const when = (id) => 2.6 + (id - 1) * 1.35, on = (id) => id < 4 && l > when(id) && l < when(id) + 1.1, dim = io(l, 6.7, 7.2);
  const fly = [1, 2, 3].map((id) => {
    const p = io(l, when(id) + .2, when(id) + 1), a = R.findIndex((r) => r[0] === id), h = `height="48" rx="6" fill="#dfe2ff"`;
    if (!p) return "";
    const lx = mix(30, 254, p), rx = mix(590, 366, p), ly = mix(y(id - 1), y(id - 1), p), ry = mix(y(a), y(id - 1), p);
    return `<rect x="${lx}" y="${ly - 24}" width="${mix(100, 124, p)}" ${h}/><rect x="${rx}" y="${ry - 24}" width="100" ${h}/>
      <text x="${lx + 14}" y="${ly + 7}" font-size="21" font-weight="500" fill="#15183d">${L[id - 1][1]}</text><text x="${rx + 86}" y="${ry + 7}" text-anchor="end" font-size="21" font-weight="500" fill="#15183d">${R[a][1]}</text>`;
  });
  return table(30, 176, "students", "id", "name", .2) + table(514, 176, "marks", "id", "score", .5) + table(254, 212, "result", "name", "score", 2) +
    L.map((r, i) => row(30, 176, r[0], r[1], i, .4, on(r[0]), r[0] === 4 ? dim : 0)).join("") + R.map((r, i) => row(514, 176, r[0], r[1], i, .7, on(r[0]), r[0] === 5 ? dim : 0)).join("") + fly.join("") +
    `<text x="360" y="418" text-anchor="middle" font-size="21" fill="#dfe2ff" opacity="${dim}">4 and 5 have no partner</text>`;
};

/* ---------- DevOps: the pipeline catches the bug, then ships ---------- */
const loopAt = (a) => { const d = 1 + Math.sin(a) ** 2; return [360 + 285 * Math.cos(a) / d, 208 + 330 * Math.sin(a) * Math.cos(a) / d]; };
const TRACK = "M" + Array.from({ length: 97 }, (_, i) => loopAt(i / 48 * Math.PI).map((n) => n.toFixed(1)).join(" ")).join("L") + "Z";
const drawPipe = (l) => {
  const P = Math.PI, stop = [["code", 1], ["build", 1.2], ["test", 1.8], ["deploy", 2]];
  // out to the failing test, back to fix the code, then all the way to deploy
  const a = P * (1 + .8 * io(l, 1, 2.8) - .8 * io(l, 3.6, 4.6) + io(l, 5.1, 7.2)), red = l > 2.7 && l < 4.7, [bx, by] = loopAt(a);
  const nodes = stop.map(([name, k], i) => {
    const [x, y] = loopAt(P * k), fail = i === 2 && l > 2.7 && l < 4.9, done = l > 5.1 && a >= P * k - .02;
    return `<g transform="${tr(x, y, out(l, .3 + i * .12, .8 + i * .12) * (1 + (fail ? .16 * bump(l, 2.7, 3.2) : i === 3 ? .25 * bump(l, 7.1, 7.7) : 0)))}"><circle r="50" fill="${fail ? "#ff4d3d" : done ? "#8be0a4" : "#ffd2ad"}"/><text y="7" text-anchor="middle" font-size="20" font-weight="500" fill="#301606">${name}</text></g>`;
  });
  const msg = l > 7.1 ? "v2 is live" : l > 5.1 ? "fixed, trying again" : l > 2.7 ? "test failed, nothing shipped" : "commit pushed";
  return `<path d="${TRACK}" fill="none" stroke="#ff9b52" stroke-width="30" opacity="${raw(l, .1, .5)}"/>${nodes.join("")}
    <circle cx="${bx}" cy="${by - 64 * (l > .8 ? 1 : 0)}" r="13" fill="${red ? "#ff4d3d" : "#fff"}" opacity="${raw(l, .8, 1)}"/>
    <text x="360" y="424" text-anchor="middle" font-size="25" font-weight="500" fill="${red ? "#ff9d8a" : "#ffd2ad"}" opacity="${raw(l, .8, 1)}">${msg}</text>`;
};

/* ---------- Data Science and ML: a line learns from the dots ---------- */
const DOTS = [[1, 24], [1.7, 41], [2.3, 33], [3, 52], [3.6, 44], [4.2, 61], [4.8, 50], [5.5, 70], [6.2, 63], [7.7, 88], [8.3, 80], [9, 97], [9.6, 90]];
const FIT = (() => { // least squares
  const n = DOTS.length, mx = DOTS.reduce((s, d) => s + d[0], 0) / n, my = DOTS.reduce((s, d) => s + d[1], 0) / n;
  const m = DOTS.reduce((s, d) => s + (d[0] - mx) * (d[1] - my), 0) / DOTS.reduce((s, d) => s + (d[0] - mx) ** 2, 0);
  return [m, my - m * mx];
})();
const drawFit = (l) => {
  const X = (x) => 70 + x * 60, Y = (y) => 385 - y * 3.4, k = Math.max(0, l - 2.2), left = l > 5.6 ? 0 : Math.exp(-1.5 * k) * Math.cos(4.5 * k);
  const m = FIT[0] - 13 * left, b = FIT[1] + 62 * left, at = (x) => m * x + b, line = io(l, 1.5, 2.1), guess = at(7), g = io(l, 6.2, 6.9);
  const miss = raw(l, 2, 2.3) * (1 - raw(l, 5.8, 6.2));
  return `<path d="M70 40V385H690" fill="none" stroke="#a5497f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="690" y="420" text-anchor="end" font-size="21" fill="#ffd3e8">hours studied</text><text x="86" y="52" font-size="21" fill="#ffd3e8">marks</text>` +
    DOTS.map(([x, y]) => `<path d="M${X(x)} ${Y(y)}V${Y(at(x))}" stroke="#ffd3e8" stroke-width="2" opacity="${.7 * miss}"/>`).join("") +
    `<path d="M${X(.4)} ${Y(at(.4))}L${X(mix(.4, 10, line))} ${Y(at(mix(.4, 10, line)))}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${line ? 1 : 0}"/>` +
    DOTS.map(([x, y], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${11 * out(l, .2 + i * .08, .6 + i * .08)}" fill="#ff8fc4"/>`).join("") +
    (g ? `<path d="M${X(7)} 385V${mix(385, Y(guess), g)}" stroke="#ffd34d" stroke-width="4" stroke-dasharray="8 7"/><g transform="${tr(X(7), Y(guess), out(l, 6.8, 7.2))}"><circle r="14" fill="#ffd34d"/><rect x="-74" y="-66" width="148" height="40" rx="7" fill="#ffd34d"/><text y="-39" text-anchor="middle" font-size="21" font-weight="500" fill="#32102a">7 h: ${Math.round(guess)}</text></g>` : "");
};

/* ---------- Java: compile once, run on every system ---------- */
const drawJava = (l) => {
  const OS = ["Windows", "macOS", "Linux"], doc = io(l, 1.6, 2.4), made = out(l, 2.7, 3.2);
  const screens = OS.map((name, i) => {
    const y = 78 + i * 138, on = out(l, 5.5 + i * .35, 5.9 + i * .35);
    return `<g transform="${tr(610, y, out(l, .4 + i * .12, .9 + i * .12))}"><rect x="-86" y="-56" width="172" height="92" rx="9" fill="#a9653a"/><rect x="-76" y="-46" width="152" height="72" rx="4" fill="${on > .5 ? "#ffe3cc" : "#1c0f09"}"/>
      <text y="3" text-anchor="middle" font-size="32" font-weight="500" fill="#2b1810" opacity="${on}">Hi</text><text y="59" text-anchor="middle" font-size="20" fill="#ffe3cc">${name}</text></g>`;
  });
  const copies = OS.map((_, i) => { const p = io(l, 4 + i * .35, 5.2 + i * .35); return p > 0 && p < 1 ? `<g transform="${tr(mix(330, 560, p), mix(215, 68 + i * 138, p), mix(1, .55, p))}"><rect x="-62" y="-32" width="124" height="64" rx="8" fill="#ffc79d"/><text y="8" text-anchor="middle" font-size="22" font-weight="500" fill="#2b1810">.class</text></g>` : ""; });
  return screens.join("") + copies.join("") + `<g transform="${tr(mix(120, 330, doc), 215, out(l, .1, .6) * (1 - .9 * io(l, 2.3, 2.7)))}" opacity="${1 - raw(l, 2.5, 2.7)}"><path d="M-78-100H42L78-64V100H-78Z" fill="#eaa877"/><path d="M42-100V-64H78Z" fill="#a9653a"/>
      <text y="-20" text-anchor="middle" font-size="20" font-weight="500" fill="#2b1810">Hello.java</text><path d="M-54 14H50M-54 38H20M-54 62H36" stroke="#2b1810" stroke-width="7" stroke-linecap="round"/></g>
    <g transform="${tr(330, 215, made * (1 + .05 * bump(l, 4, 4.4)))}"><rect x="-92" y="-70" width="184" height="140" rx="12" fill="#ffc79d"/><text y="-24" text-anchor="middle" font-size="22" font-weight="500" fill="#2b1810">Hello.class</text>
      <text y="16" text-anchor="middle" font-size="24" fill="#2b1810">CA FE BA BE</text><text y="46" text-anchor="middle" font-size="20" fill="#2b1810">bytecode</text></g>` +
    `<text x="330" y="420" text-anchor="middle" font-size="22" fill="#ffe3cc" opacity="${raw(l, 2.8, 3.1)}">compiled once</text>`;
};

/* ---------- Node.js: one thread, the waiting happens side by side ---------- */
const JOBS = [["read file", 2.2], ["query db", 3.4], ["call api", 1.4]];
const drawNode = (l) => {
  const lanes = JOBS.map(([name, d], i) => {
    const y = 62 + i * 92, send = io(l, 1 + i * .25, 1.5 + i * .25), t = 1.6, done = t + d, back = io(l, done, done + .5), fill = raw(l, t, done);
    const move = send < 1 ? send : 1 - back, [x, by] = [mix(130, 292, move), mix(154, y, move)];
    return `<rect x="310" y="${y - 32}" width="380" height="64" rx="10" fill="#17401d"/><rect x="310" y="${y - 32}" width="${380 * fill}" height="64" rx="10" fill="${fill === 1 ? "#6fd47a" : "#3a8f45"}"/>
      <text x="330" y="${y + 8}" font-size="22" font-weight="500" fill="${fill === 1 ? "#0d2611" : "#fff"}">${name}</text><text x="670" y="${y + 8}" text-anchor="end" font-size="21" fill="${fill === 1 ? "#0d2611" : "#fff"}">${(d * fill).toFixed(1)} s</text>` +
      (send > 0 && back < 1 ? `<circle cx="${x}" cy="${by}" r="12" fill="${back ? "#ffd34d" : "#e6ffe8"}"/>` : "");
  });
  const beat = JOBS.reduce((s, [, d]) => s + bump(l, 2 + d, 2.4 + d), 0), sum = JOBS.reduce((s, j) => s + j[1], 0), max = Math.max(...JOBS.map((j) => j[1])), S = 440 / sum;
  return lanes.join("") + `<g transform="${tr(130, 154, out(l, .2, .7) * (1 + .1 * beat))}"><circle r="84" fill="#6fd47a"/><text y="-4" text-anchor="middle" font-size="24" font-weight="500" fill="#0d2611">1</text><text y="24" text-anchor="middle" font-size="22" font-weight="500" fill="#0d2611">thread</text></g>` +
    [["one by one", sum, "#3a8f45", 5.4], ["together", max, "#ffd34d", 6.1]].map(([name, v, fill, t], i) => { const p = io(l, t, t + .8), y = 344 + i * 54; return `<g opacity="${raw(l, t - .2, t)}"><text x="30" y="${y + 7}" font-size="21" fill="#d5f5d8">${name}</text><rect x="172" y="${y - 17}" width="${v * S * p}" height="34" rx="5" fill="${fill}"/><text x="${184 + v * S * p}" y="${y + 7}" font-size="21" fill="#fff">${v.toFixed(1)} s</text></g>`; }).join("");
};

/* ---------- Operating Systems: round-robin scheduling ---------- */
const PROC = { A: [3, "#a9c8dd"], B: [2, "#ffb46b"], C: [3, "#8be0a4"], D: [1, "#f59ab8"] };
const TURNS = (() => { // state before every turn: who runs, who waits, what each still needs
  const left = Object.fromEntries(Object.entries(PROC).map(([k, v]) => [k, v[0]])), q = Object.keys(PROC), all = [];
  while (q.length) { const run = q.shift(); all.push({ run, q: [...q], left: { ...left } }); if (--left[run]) q.push(run); }
  return [{ run: "", q: Object.keys(PROC), left: all[0].left }, ...all, { run: "", q: [], left: { ...left } }];
})();
const drawSched = (l) => {
  const T = .72, clock = Math.max(0, Math.min(TURNS.length - 1, (l - 1) / T + 1)), n = l < 1 ? 0 : Math.floor(clock), u = l < 1 ? 1 : clock - n, last = TURNS.length - 1;
  const where = (k, s) => { const t = TURNS[s], i = t.q.indexOf(k); return t.run === k ? [585, 160] : i >= 0 ? [400 - i * 108, 160] : null; };
  const cards = Object.keys(PROC).map((k, i) => {
    const b = where(k, n), a = n ? where(k, n - 1) : b, p = io(u, 0, .45);
    if (!a) return "";
    const [x, y] = b ? [mix(a[0], b[0], p), a[0] === 585 && b[0] !== 585 ? 160 + 150 * Math.sin(Math.PI * p) : 160] : [585, 160 - 60 * p];
    const left = TURNS[n].left[k];
    return `<g transform="${tr(x, y, out(l, .2 + i * .1, .7 + i * .1))}" opacity="${b ? 1 : 1 - p}"><rect x="-44" y="-44" width="88" height="88" rx="10" fill="${PROC[k][1]}"/><text y="8" text-anchor="middle" font-size="34" font-weight="500" fill="#18222b">${k}</text>${Array.from({ length: left }, (_, j) => `<circle cx="${(j - (left - 1) / 2) * 17}" cy="27" r="5.5" fill="#18222b"/>`).join("")}</g>`;
  });
  const w = 660 / (last - 1), gantt = TURNS.slice(1, last).map((t, i) => { const p = raw(clock, i + 1, i + 2); return p ? `<rect x="${30 + i * w}" y="336" width="${(w - 5) * p}" height="52" rx="5" fill="${PROC[t.run][1]}"/><text x="${30 + i * w + w / 2 - 2}" y="370" text-anchor="middle" font-size="23" font-weight="500" fill="#18222b" opacity="${raw(p, .6, .9)}">${t.run}</text>` : ""; });
  const pins = [-45, -15, 15, 45].map((d) => `M${585 + d} 58V74M${585 + d} 246V262M483 ${160 + d}H499M671 ${160 + d}H687`).join("");
  return `<g opacity="${raw(l, .1, .4)}"><path d="${pins}" stroke="#6f8ea3" stroke-width="8" stroke-linecap="round"/><rect x="499" y="74" width="172" height="172" rx="14" fill="#3b5262"/><rect x="527" y="102" width="116" height="116" rx="12" fill="#18222b"/>
    <text x="585" y="44" text-anchor="middle" font-size="22" fill="#dcebf5">CPU</text><text x="238" y="88" text-anchor="middle" font-size="22" fill="#dcebf5">ready queue</text><rect x="30" y="336" width="655" height="52" rx="5" fill="#243441"/><text x="30" y="424" font-size="21" fill="#dcebf5">time</text></g>` + gantt.join("") + cards.join("");
};

/* ---------- React: a state change re-renders one branch, not the page ---------- */
const drawReact = (l) => {
  const taps = [2.3, 4.2, 6.1], n = taps.filter((t) => l > t + .9).length, t0 = taps.filter((t) => l > t).pop() ?? -9, k = l - t0;
  const at = { App: [510, 60], Nav: [370, 190], Cart: [510, 190], Footer: [646, 190], Button: [436, 330], Count: [584, 330] };
  const lines = [["App", "Nav"], ["App", "Cart"], ["App", "Footer"], ["Cart", "Button"], ["Cart", "Count"]];
  const glow = { Button: bump(k, 0, .5), Cart: bump(k, .3, 1), Count: bump(k, .7, 1.7) };
  const dot = k < .4 ? [at.Button, at.Cart, k / .4] : k < .8 ? [at.Cart, at.Count, (k - .4) / .4] : null;
  return `<path d="${lines.map(([a, b]) => `M${at[a]}L${at[b]}`).join("")}" stroke="#2b7a8a" stroke-width="4" opacity="${raw(l, .5, .9)}"/>` +
    Object.entries(at).map(([name, [x, y]], i) => { const g = glow[name] || 0; return `<g transform="${tr(x, y, out(l, .3 + i * .1, .8 + i * .1) * (1 + .12 * g))}"><rect x="-60" y="-27" width="120" height="54" rx="8" fill="${g > .15 ? "#5fdcf2" : "#1d5663"}"/><text y="7" text-anchor="middle" font-size="21" font-weight="500" fill="${g > .15 ? "#06262e" : "#e2faff"}">${name}</text></g>`; }).join("") +
    (dot ? `<circle cx="${mix(dot[0][0], dot[1][0], dot[2])}" cy="${mix(dot[0][1], dot[1][1], dot[2])}" r="10" fill="#fff"/>` : "") +
    `<g transform="${tr(150, 212, out(l, .1, .6))}"><rect x="-120" y="-180" width="240" height="360" rx="18" fill="#e2faff"/><rect x="-100" y="-160" width="200" height="36" rx="6" fill="#9fd3de"/><rect x="-100" y="124" width="200" height="36" rx="6" fill="#9fd3de"/>
      <text y="22" text-anchor="middle" font-size="${84 + 22 * bump(k, .9, 1.4)}" font-weight="500" fill="#06262e">${n}</text>
      <g transform="${tr(0, 78, 1 - .08 * bump(k, 0, .3))}"><rect x="-84" y="-27" width="168" height="54" rx="8" fill="#0f7f95"/><text y="8" text-anchor="middle" font-size="22" font-weight="500" fill="#fff">Add to cart</text></g></g>
    <path transform="${tr(mix(230, 212, io(l, 1.6, 2.2)), mix(380, 306, io(l, 1.6, 2.2)) + 6 * bump(k, 0, .3))}" d="M0 0V38L10 29 17 45 25 41 18 26H31Z" fill="#fff" stroke="#06262e" stroke-width="3" stroke-linejoin="round" opacity="${raw(l, 1.4, 1.6)}"/>
    <text x="510" y="420" text-anchor="middle" font-size="21" fill="#c6f3fb" opacity="${raw(l, 3, 3.3)}">Nav and Footer stay as they are</text>`;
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
  { id: "blockchain", len: 9, bg: "#2a1d06", ac: "#f5b942", file: "chain.py", note: "change one block, break the chain",
    code: ['block.hash = sha256(prev + data)', 'chain[0].data = "pay 500"', 'valid(chain)  # False'], at: [0, 4.8, 5.8], draw: drawChain },
  { id: "dbms", len: 9, bg: "#15183d", ac: "#9aa5ff", file: "join.sql", note: "two tables, one answer",
    code: ['SELECT name, score', 'FROM students JOIN marks', 'ON students.id = marks.id;'], at: [0, 1.4, 2.6], draw: drawJoin },
  { id: "react", len: 9, bg: "#06262e", ac: "#5fdcf2", file: "Cart.jsx", note: "only what changed updates",
    code: ['const [n, setN] = useState(0);', '<button onClick={() => setN(n + 1)}>', '<Count value={n} />'], at: [0, 2.2, 6.8], draw: drawReact },
  { id: "operating-systems", len: 9, bg: "#18222b", ac: "#a9c8dd", file: "scheduler.c", note: "everyone gets a short turn",
    code: ['while ((p = pop(queue))) {', '  run(p, SLICE);', '  if (!p->done) push(queue, p); }'], at: [0, 1.2, 3], draw: drawSched },
  { id: "devops", len: 9, bg: "#301606", ac: "#ff9b52", file: "deploy.yml", note: "bugs stop here, not in production",
    code: ['on: push', 'run: npm test', 'run: npm run deploy'], at: [0, 2.2, 6.3], draw: drawPipe },
  { id: "java", len: 9, bg: "#2b1810", ac: "#eaa877", file: "terminal", note: "write once, run anywhere",
    code: ['System.out.println("Hi");', '$ javac Hello.java', '$ java Hello'], at: [0, 1.6, 4], draw: drawJava },
  { id: "cloud-computing", len: 9, bg: "#0c1d33", ac: "#8ec1ff", file: "autoscale.yml", note: "servers follow the traffic",
    code: ['minReplicas: 1', 'maxReplicas: 6', 'averageUtilization: 60'], at: [0, 3.4, 5.6], draw: drawCloud },
  { id: "nodejs", len: 9, bg: "#0d2611", ac: "#6fd47a", file: "server.js", note: "wait together, not in line",
    code: ['await Promise.all([', '  readFile(f), query(sql), fetch(url)', ']);'], at: [0, 1, 5], draw: drawNode },
  { id: "data-science-ml", len: 9, bg: "#32102a", ac: "#ff8fc4", file: "model.py", note: "the line learns from the dots",
    code: ['model = LinearRegression()', 'model.fit(hours, marks)', 'model.predict([[7]])'], at: [0, 2, 6.1], draw: drawFit },
];
