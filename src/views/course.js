import { getCourseTree, playlist } from "../db.js";
import { link, qs } from "../router.js";
import { esc, byOrder, safeUrl, plural } from "../utils.js";
import { topbar } from "./common.js";

export default async function coursePage(app, stale) {
  const course = await getCourseTree(qs("id") || "");
  if (stale()) return;
  const top = topbar(`<a class="link" href="${link.home()}">All courses</a>`);

  if (!course || !course.published) {
    app.innerHTML = top + `<main class="wrap"><p class="empty">Course not found.</p><a class="btn" href="${link.home()}">Back to courses</a></main>`;
    return;
  }

  document.title = `${course.title} · codeChapters`;
  const seasons = byOrder(course.seasons);
  const first = playlist(course)[0];
  const bg = safeUrl(course.thumbnailUrl);
  app.innerHTML = top + `
    <section class="hero" ${bg ? `style="background-image:url('${esc(bg)}')"` : ""}><div>
      <h1>${esc(course.title)}</h1><p>${esc(course.description)}</p>
      <p class="muted">${plural(seasons.length, "season")} · ${plural(playlist(course).length, "episode")}</p>
      ${first ? `<a class="btn light" href="${link.watch(course.id, first.season.id, first.episode.id)}">▶ Start watching</a>` : ""}
    </div></section>
    <main class="wrap"><div class="season-tabs" id="tabs"></div><div class="episodes" id="episodes"></div></main>`;

  const tabs = document.getElementById("tabs");
  const list = document.getElementById("episodes");
  if (!seasons.length) { list.innerHTML = `<p class="empty">Episodes are coming soon.</p>`; return; }

  const show = (sid) => {
    tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.id === sid));
    const s = seasons.find((x) => x.id === sid);
    const eps = byOrder(s.episodes);
    list.innerHTML = eps.map((e, i) => `
      <a class="episode" href="${link.watch(course.id, s.id, e.id)}">
        <div class="num">${i + 1}</div>
        <div class="t"><strong>${esc(e.title)}</strong></div>
        <div class="play">▶</div>
      </a>`).join("") || `<p class="empty">No episodes in this season yet.</p>`;
  };
  tabs.innerHTML = seasons.map((s) => `<button data-id="${esc(s.id)}">${esc(s.title)}</button>`).join("");
  tabs.onclick = (ev) => { const b = ev.target.closest("button"); if (b) show(b.dataset.id); };
  show((seasons.find((s) => s.id === qs("season")) || seasons[0]).id);
}
