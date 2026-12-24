import { listPublishedCourses, listComingSoon, getCourseTree, playlist } from "../db.js";
import { link } from "../router.js";
import { esc, thumb, plural } from "../utils.js";
import { icon } from "../icons.js";
import { installButton } from "../pwa.js";
import meUrl from "../assets/me.webp";
import { startIgFx } from "./igfx.js";
import { continueList, getProgress, forget } from "../progress.js";
import { topbar, adminLink } from "./common.js";
import { SCENES, heroBanner, startHero } from "./hero.js";

const IG = "https://www.instagram.com/codechapters/";
const SITE = "https://kedarisettisatwik.github.io/codeChapters/";

/* ---------- Sections ---------- */

const landingHero = () => `
  <section class="hero">
    <div class="hero-text rise">
      <span class="pill"><i></i>First chapters are being recorded</span>
      <h1>Short coding courses, one reel at a time</h1>
      <p class="lede">Every course is split into seasons and episodes, and every episode is a short reel. Pick a course, watch a reel, and carry on where you left off.</p>
      <div class="actions">
        <a class="btn primary" href="${IG}" target="_blank" rel="noopener">${icon("instagram")}Follow on Instagram</a>
        <a class="btn" href="#how" data-scroll>${icon("help")}How it works</a>
      </div>
    </div>
    <div class="code-win term" aria-label="Animated build log: the first course is being prepared">
      <div class="code-bar"><i></i><i></i><i></i><span>terminal — codeChapters</span></div>
      <div class="term-log" id="termLog"></div>
    </div>
  </section>`;

function soonRow(soon) {
  if (!soon.length) return "";
  return `
    <section class="row rise" style="--d:2">
      <h2 class="row-title">${icon("clock")}Coming soon</h2>
      <div class="grid">
        ${soon.map((c, i) => `
          <a class="card soon" href="${link.course(c.id)}" style="--i:${i}" aria-label="${esc(c.title)}, coming soon">
            <div class="thumb">${thumb(c.thumbnailUrl, c.title)}<span class="tag">${icon("clock", 14)}Coming soon</span></div>
            <div class="meta"><h3>${esc(c.title)}</h3>${c.description ? `<p>${esc(c.description)}</p>` : ""}</div>
          </a>`).join("")}
      </div>
    </section>`;
}

const howItWorks = () => `
  <section class="row" id="how">
    <h2 class="row-title">${icon("book")}How it works</h2>
    <div class="steps">
      <div class="step"><span class="ico">${icon("layers", 20)}</span><h3>Pick a course</h3><p>Each course is broken into seasons, so you always know what comes next</p></div>
      <div class="step"><span class="ico">${icon("phone", 20)}</span><h3>Watch one reel</h3><p>One idea per episode, short enough for a break between classes</p></div>
      <div class="step"><span class="ico">${icon("restart", 20)}</span><h3>Carry on later</h3><p>Continue watching remembers the episode you stopped at on this device</p></div>
    </div>
  </section>`;

const instagram = () => `
  <section class="row">
    <div class="ig" id="ig">
      <canvas class="ig-fx" aria-hidden="true"></canvas>
      <div class="px">
        <span class="px-cover" data-d="-0.6" style="left:-10px;top:0"><img src="covers/react.webp" alt="" loading="lazy"></span>
        <span class="px-cover" data-d="-0.4" style="left:120px;top:150px"><img src="covers/system-design.webp" alt="" loading="lazy"></span>
        <span class="px-halo" data-d="0.2"></span>
        <button class="px-me" type="button" data-blast data-d="0.35" aria-label="Tap for a surprise" title="Tap me">
          <span class="photo"><img src="${meUrl}" alt="Profile picture of the codeChapters creator" width="256" height="256"></span>
        </button>
        <span class="px-chip" data-d="1.1" style="left:0;top:170px">{ }</span>
        <span class="px-chip accent" data-d="1.4" style="left:200px;top:20px">&lt;/&gt;</span>
        <span class="px-chip" data-d="0.9" style="left:215px;top:120px">=&gt;</span>
      </div>
      <div class="who">
        <h2>Support codeChapters on Instagram</h2>
        <span class="mono handle">@codechapters</span>
        <p>New reels land on Instagram first. Follow along, and if an episode helped you, a like or a share helps more people find it.</p>
        <div class="help"><span>${icon("heart", 16)}Like</span><span>${icon("comment", 16)}Comment a topic</span><span>${icon("send", 16)}Share with a friend</span></div>
      </div>
      <div class="ig-acts">
        <a class="btn primary" href="${IG}" target="_blank" rel="noopener">${icon("instagram")}Follow</a>
        <button class="btn" id="copyLink" type="button">${icon("link")}<span>Copy site link</span></button>
      </div>
    </div>
  </section>`;

const footer = () => `<footer class="foot"><span>codeChapters · short coding courses</span><a href="${IG}" target="_blank" rel="noopener">@codechapters on Instagram</a></footer>`;

/* ---------- Behaviour ---------- */

const TIPS = [
  "one reel a day adds up fast",
  "stuck? rewatch the reel, it's only a minute",
  "commit early, commit often",
  "small steps still count as progress",
  "read the error message, then read it again",
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function greeting() {
  const h = new Date().getHours();
  const hello = h < 5 ? "Still up? Hello, night owl" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : h < 22 ? "Good evening" : "Good night, night owl";
  let back = false;
  try { back = !!localStorage.getItem("cc.seen"); localStorage.setItem("cc.seen", "1"); } catch { /* private mode */ }
  return `${hello}, ${back ? "nice to see you back" : "welcome to codeChapters"}`;
}

/** A friendly terminal that greets the visitor, then starts over. Stops once it leaves the page. */
async function runTerminal(log) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const live = () => log.isConnected;
  const hello = greeting();
  let tip = Math.floor(Math.random() * TIPS.length);
  const add = (html, cls = "term-row") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; log.append(d); return d; };

  async function type(cmd) {
    const row = add("");
    for (let i = reduce ? cmd.length : 0; i <= cmd.length; i++) {
      row.innerHTML = `<span><span class="tk-c">$ </span><span class="tk-f">${esc(cmd.slice(0, i))}</span><span class="caret"></span></span>`;
      if (!reduce) await sleep(45);
    }
    row.innerHTML = `<span><span class="tk-c">$ </span><span class="tk-f">${esc(cmd)}</span></span>`;
    await sleep(reduce ? 0 : 300);
  }
  const say = async (text, cls = "") => { add(`<span class="${cls}">${esc(text)}</span>`, "term-out"); await sleep(reduce ? 0 : 900); };

  while (live()) {
    log.innerHTML = `<div class="tk-c">// hello from codeChapters</div>`;
    await type("greet");
    await say(hello, "tk-s");
    if (!live()) return;
    await type("brew coffee");
    const row = add(`<span><span class="meter"><span></span></span><span class="tk-a">0%</span></span>`, "term-out");
    const bar = row.querySelector(".meter span"), pc = row.querySelector(".tk-a");
    for (let p = reduce ? 100 : 0; p <= 100; p += 5) { bar.style.width = p + "%"; pc.textContent = p + "%"; if (!reduce) await sleep(70); }
    row.insertAdjacentHTML("beforeend", `<span class="tk-ok">ready</span>`);
    await sleep(reduce ? 0 : 500);
    if (!live()) return;
    await type("status");
    await say("first chapters are being recorded");
    await type("tip");
    await say(TIPS[tip++ % TIPS.length]);
    add(`<span class="tk-s">see you in episode 1</span><span class="caret"></span>`, "term-end");
    if (reduce) return;
    await sleep(6000);
  }
}

function bindShared(app) {
  app.querySelector("#copyLink")?.addEventListener("click", async (e) => {
    const label = e.currentTarget.querySelector("span");
    try { await navigator.clipboard.writeText(SITE); label.textContent = "Link copied"; }
    catch { label.textContent = SITE.replace("https://", ""); }
    setTimeout(() => (label.textContent = "Copy site link"), 2500);
  });
  const ig = app.querySelector("#ig");
  if (ig) startIgFx(ig);
  app.querySelector("[data-scroll]")?.addEventListener("click", (e) => {
    e.preventDefault(); // keep the hash router on #/
    document.getElementById("how").scrollIntoView({ behavior: "smooth" });
  });
}

const pct = (p) => Math.round(((p.index + 1) / Math.max(1, p.total)) * 100);

function continueRow(courses) {
  const byId = new Map(courses.map((c) => [c.id, c]));
  // Only courses that are still published; deleted or hidden ones drop out quietly.
  const items = continueList().filter((p) => byId.has(p.courseId));
  if (!items.length) return "";
  return `
    <section class="row rise" style="--d:1">
      <h2 class="row-title">${icon("restart")}Continue watching</h2>
      <div class="scroller" id="continue">
        ${items.map((p) => {
          const c = byId.get(p.courseId);
          return `
          <article class="cw" data-course="${esc(c.id)}">
            <a class="cw-link" href="${link.watch(c.id, p.seasonId, p.episodeId)}" aria-label="Resume ${esc(c.title)}, ${esc(p.label)}">
              <div class="thumb">
                ${thumb(c.thumbnailUrl, c.title)}
                <span class="thumb-play">${icon("play", 20)}</span>
                <span class="bar"><span style="width:${pct(p)}%"></span></span>
              </div>
              <div class="meta">
                <h3>${esc(c.title)}</h3>
                <p class="mono">${esc(p.label)} · ${esc(p.title)}</p>
              </div>
            </a>
            <button class="cw-x" data-forget="${esc(c.id)}" aria-label="Remove ${esc(c.title)} from Continue watching" title="Remove">${icon("x", 16)}</button>
          </article>`;
        }).join("")}
      </div>
    </section>`;
}

/** Where Play goes: the episode they stopped at, else the first one. */
function startOf(id, tree) {
  const list = tree ? playlist(tree) : [], prog = getProgress(id);
  const resume = prog && !prog.done && list.find((p) => p.season.id === prog.seasonId && p.episode.id === prog.episodeId);
  return { list, prog, resume, start: resume || list[0] };
}

/** One banner scene per course that has an animation and is published or coming soon. The featured course goes first.
 * shortcut: courses without a scene never show in the banner, add one to SCENES when they are published. */
async function bannerItems(courses, soon) {
  const live = new Set(courses.map((c) => c.id)), all = new Map([...soon, ...courses].map((c) => [c.id, c]));
  const items = await Promise.all(SCENES.filter((s) => all.has(s.id)).map(async (s) => {
    const { title, description } = all.get(s.id);
    const item = { ...s, title, text: description };
    if (!live.has(s.id)) return { ...item, eyebrow: "Coming soon",
      main: { label: "Follow", icon: "instagram", href: IG, external: true }, more: { label: "See course", href: link.course(s.id) } };
    const tree = await getCourseTree(s.id).catch(() => null);
    const { list, prog, resume, start } = startOf(s.id, tree);
    return { ...item,
      eyebrow: (s.id === courses[0].id ? "Featured" : "Watch now") + (list.length ? ` · ${plural(tree.seasons.length, "season")} · ${plural(list.length, "episode")}` : ""),
      main: { label: resume ? `Resume ${prog.label}` : "Play", icon: "play", href: start ? link.watch(s.id, start.season.id, start.episode.id) : link.course(s.id) },
      more: { label: "Episodes", href: link.course(s.id) } };
  }));
  return items.sort((a, b) => (b.id === courses[0].id) - (a.id === courses[0].id));
}

export default async function home(app, stale) {
  document.title = "codeChapters";
  const [courses, soon] = await Promise.all([listPublishedCourses(), listComingSoon()]);
  if (stale()) return;
  const top = topbar(installButton() + adminLink());

  if (!courses.length) {
    app.innerHTML = top + landingHero() + `<main class="wrap">${soonRow(soon)}${howItWorks()}${instagram()}</main>` + footer();
    bindShared(app);
    runTerminal(app.querySelector("#termLog"));
    return;
  }

  const items = await bannerItems(courses, soon);
  if (stale()) return;

  app.innerHTML = top + (items.length ? heroBanner() : "") + `
    <main class="wrap">
      <div id="continueSlot">${continueRow(courses)}</div>
      <section class="row rise" style="--d:2">
        <h2 class="row-title">${icon("layers")}All courses</h2>
        <div class="grid">
          ${courses.map((c, i) => {
            const p = getProgress(c.id);
            return `
            <a class="card" href="${link.course(c.id)}" style="--i:${i}">
              <div class="thumb">
                ${thumb(c.thumbnailUrl, c.title)}
                <span class="thumb-play">${icon("play", 20)}</span>
                ${p ? `<span class="bar"><span style="width:${p.done ? 100 : pct(p)}%"></span></span>` : ""}
              </div>
              <div class="meta">
                <h3>${esc(c.title)}</h3>
                ${c.description ? `<p>${esc(c.description)}</p>` : ""}
              </div>
            </a>`;
          }).join("")}
        </div>
      </section>
      ${soonRow(soon)}
      ${instagram()}
    </main>` + footer();
  bindShared(app);
  if (items.length) startHero(app.querySelector(".hb"), items);

  app.querySelector("#continueSlot").addEventListener("click", (e) => {
    const b = e.target.closest("[data-forget]");
    if (!b) return;
    forget(b.dataset.forget);
    const card = b.closest(".cw");
    if (card.parentElement.children.length === 1) e.currentTarget.innerHTML = "";
    else card.remove();
  });
}
