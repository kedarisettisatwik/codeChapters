import { listPublishedCourses, getCourseTree, playlist } from "../db.js";
import { link } from "../router.js";
import { esc, thumb, safeUrl } from "../utils.js";
import { topbar } from "./common.js";

export default async function home(app, stale) {
  document.title = "codeChapters";
  const courses = await listPublishedCourses();
  if (stale()) return;

  if (!courses.length) {
    app.innerHTML = topbar(`<a class="link" href="${link.login()}">Admin</a>`) +
      `<main class="wrap"><p class="empty">No courses yet. Check back soon.</p></main>`;
    return;
  }

  const f = courses[0];
  const bg = safeUrl(f.thumbnailUrl);
  app.innerHTML = topbar(`<a class="link" href="${link.login()}">Admin</a>`) + `
    <section class="hero" ${bg ? `style="background-image:url('${esc(bg)}')"` : ""}><div>
      <h1>${esc(f.title)}</h1><p>${esc(f.description)}</p>
      <span id="heroPlay"></span>
      <a class="btn" href="${link.course(f.id)}">ⓘ Episodes</a>
    </div></section>
    <main class="wrap">
      <h2 class="row-title">All courses</h2>
      <div class="grid">
        ${courses.map((c) => `
          <a class="card" href="${link.course(c.id)}">
            ${thumb(c.thumbnailUrl, c.title)}
            <div class="meta"><h3>${esc(c.title)}</h3>${c.description ? `<small>${esc(c.description)}</small>` : ""}</div>
          </a>`).join("")}
      </div>
    </main>`;

  // Fill in the hero Play button once the featured course's first episode is known.
  getCourseTree(f.id).then((tree) => {
    const first = tree && playlist(tree)[0];
    const slot = document.getElementById("heroPlay");
    if (first && slot && !stale())
      slot.outerHTML = `<a class="btn light" href="${link.watch(f.id, first.season.id, first.episode.id)}">▶ Play</a>`;
  }).catch(() => {});
}
