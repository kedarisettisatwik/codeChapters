import { listPublishedCourses, getCourseTree, playlist } from "../db.js";
import { link } from "../router.js";
import { esc, thumb, plural } from "../utils.js";
import { icon } from "../icons.js";
import { continueList, getProgress, forget } from "../progress.js";
import { topbar, adminLink, codeWindow } from "./common.js";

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

export default async function home(app, stale) {
  document.title = "codeChapters";
  const courses = await listPublishedCourses();
  if (stale()) return;
  const top = topbar(adminLink());

  if (!courses.length) {
    app.innerHTML = top + `<main class="wrap"><div class="empty">${icon("film", 28)}<p>No courses yet. Check back soon</p></div></main>`;
    return;
  }

  const f = courses[0];
  const tree = await getCourseTree(f.id).catch(() => null);
  if (stale()) return;
  const list = tree ? playlist(tree) : [];
  const prog = getProgress(f.id);
  const resume = prog && !prog.done && list.find((p) => p.season.id === prog.seasonId && p.episode.id === prog.episodeId);
  const start = resume || list[0];

  app.innerHTML = top + `
    <section class="hero">
      <div class="hero-text rise">
        <p class="eyebrow mono">Featured${tree ? ` · ${plural(tree.seasons.length, "season")} · ${plural(list.length, "episode")}` : ""}</p>
        <h1>${esc(f.title)}</h1>
        ${f.description ? `<p class="lede">${esc(f.description)}</p>` : ""}
        <div class="actions">
          ${start ? `<a class="btn primary" href="${link.watch(f.id, start.season.id, start.episode.id)}">${icon("play")}${resume ? `Resume ${esc(prog.label)}` : "Play"}</a>` : ""}
          <a class="btn" href="${link.course(f.id)}">${icon("list")}Episodes</a>
        </div>
      </div>
      ${tree && tree.seasons.length ? codeWindow(tree) : ""}
    </section>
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
    </main>`;

  app.querySelector("#continueSlot").addEventListener("click", (e) => {
    const b = e.target.closest("[data-forget]");
    if (!b) return;
    forget(b.dataset.forget);
    const card = b.closest(".cw");
    if (card.parentElement.children.length === 1) e.currentTarget.innerHTML = "";
    else card.remove();
  });
}
