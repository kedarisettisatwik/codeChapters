import { getCourseTree, playlist } from "../db.js";
import { link, qs } from "../router.js";
import { esc, byOrder, thumb, plural, safeUrl } from "../utils.js";
import { icon } from "../icons.js";
import { getProgress } from "../progress.js";
import { topbar, adminLink, codeWindow } from "./common.js";

const two = (n) => String(n).padStart(2, "0");

export default async function coursePage(app, stale) {
  const course = await getCourseTree(qs("id") || "");
  if (stale()) return;
  const top = topbar(adminLink());

  if (!course || !course.published) {
    app.innerHTML = top + `<main class="wrap"><div class="empty">${icon("alert", 28)}<p>Course not found</p><a class="btn" href="${link.home()}">${icon("back")}All courses</a></div></main>`;
    return;
  }

  document.title = `${course.title} · codeChapters`;
  const seasons = byOrder(course.seasons);
  const list = playlist(course);
  const prog = getProgress(course.id);
  const watched = new Set(prog?.watched || []);
  const resume = prog && !prog.done && list.find((p) => p.season.id === prog.seasonId && p.episode.id === prog.episodeId);
  const start = resume || list[0];

  app.innerHTML = top + `
    <section class="hero course-hero">
      <div class="hero-text rise">
        <a class="crumb" href="${link.home()}">${icon("back", 16)}All courses</a>
        <h1>${esc(course.title)}</h1>
        ${course.description ? `<p class="lede">${esc(course.description)}</p>` : ""}
        <p class="eyebrow mono">${plural(seasons.length, "season")} · ${plural(list.length, "episode")}${prog ? ` · ${watched.size} watched` : ""}</p>
        <div class="actions">
          ${start ? `<a class="btn primary" href="${link.watch(course.id, start.season.id, start.episode.id)}">${icon("play")}${resume ? `Resume ${esc(prog.label)}` : prog?.done ? "Watch again" : "Start watching"}</a>` : ""}
          ${resume ? `<a class="btn" href="${link.watch(course.id, list[0].season.id, list[0].episode.id)}">${icon("restart")}Start over</a>` : ""}
        </div>
      </div>
      ${safeUrl(course.thumbnailUrl) ? `<div class="course-art rise" style="--d:1">${thumb(course.thumbnailUrl, course.title)}</div>` : seasons.length ? codeWindow(course) : ""}
    </section>
    <main class="wrap narrow">
      <div class="tabs" id="tabs" role="tablist"></div>
      <ol class="episodes" id="episodes"></ol>
    </main>`;

  const tabs = document.getElementById("tabs");
  const listEl = document.getElementById("episodes");
  if (!seasons.length) { listEl.outerHTML = `<div class="empty">${icon("film", 28)}<p>Episodes are coming soon</p></div>`; return; }

  const show = (sid) => {
    tabs.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.id === sid;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on);
    });
    const s = seasons.find((x) => x.id === sid);
    listEl.innerHTML = byOrder(s.episodes).map((e, i) => {
      const isCur = resume && resume.season.id === s.id && resume.episode.id === e.id;
      const seen = watched.has(e.id);
      return `
      <li style="--i:${i}">
        <a class="episode${isCur ? " current" : ""}" href="${link.watch(course.id, s.id, e.id)}">
          <span class="num mono">${two(i + 1)}</span>
          <span class="t">${esc(e.title)}${isCur ? `<small class="mono">Watching</small>` : ""}</span>
          <span class="state${seen && !isCur ? " seen" : ""}" aria-label="${seen ? "Watched" : "Play"}">${icon(seen && !isCur ? "check" : "play", 16)}</span>
        </a>
      </li>`;
    }).join("") || `<li class="empty small">No episodes in this season yet</li>`;
  };
  tabs.innerHTML = seasons.map((s) => `<button role="tab" data-id="${esc(s.id)}">${esc(s.title)}<span class="mono">${s.episodes.length}</span></button>`).join("");
  tabs.onclick = (ev) => { const b = ev.target.closest("button"); if (b) show(b.dataset.id); };
  show((seasons.find((s) => s.id === qs("season")) || resume?.season || seasons[0]).id);
}
