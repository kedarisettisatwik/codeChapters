import { getCourseTree, playlist } from "../db.js";
import { link, qs } from "../router.js";
import { esc, byOrder, reelEmbedUrl } from "../utils.js";

/*
 * Full-screen reel player. The page is locked to the viewport (no scrolling):
 * a top bar with Back, the reel filling the middle, and Previous / Next at the bottom.
 */
export default async function watch(app, stale) {
  const courseId = qs("course") || "";
  const course = await getCourseTree(courseId);
  if (stale()) return;

  document.body.className = "watching";
  const list = course && course.published ? playlist(course) : [];
  if (!list.length) {
    app.innerHTML = `<div class="player"><div class="player-msg">Episode not found.<br><a class="btn" href="${link.home()}">Back to courses</a></div></div>`;
    return;
  }

  let idx = list.findIndex((p) => p.season.id === qs("season") && p.episode.id === qs("episode"));
  if (idx < 0) idx = 0;
  const { season, episode } = list[idx];
  const seasonNo = byOrder(course.seasons).indexOf(season) + 1;
  const epNo = byOrder(season.episodes).indexOf(episode) + 1;
  const prev = list[idx - 1], next = list[idx + 1];
  const href = (p) => link.watch(course.id, p.season.id, p.episode.id);
  const backHref = link.course(course.id, season.id);
  document.title = `${episode.title} · ${course.title}`;

  const embed = reelEmbedUrl(episode.reelUrl);
  const canFullscreen = !!document.documentElement.requestFullscreen;

  app.innerHTML = `
    <div class="player">
      <header class="player-top">
        <a class="icon-btn" href="${backHref}" aria-label="Back to course">←<span>Back</span></a>
        <div class="player-title">
          <strong>${esc(episode.title)}</strong>
          <small>${esc(course.title)} · S${seasonNo} E${epNo}</small>
        </div>
        ${canFullscreen ? `<button class="icon-btn" id="fs" aria-label="Toggle full screen">⛶</button>` : `<span class="icon-btn ghost"></span>`}
      </header>

      <div class="player-stage">
        ${embed
          ? `<div class="reel-box"><iframe src="${esc(embed)}" title="${esc(episode.title)}" allowfullscreen scrolling="no"
               allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"></iframe></div>`
          : `<div class="player-msg">This episode's reel link isn't valid.<br><small>${esc(episode.reelUrl)}</small></div>`}
      </div>

      <nav class="player-controls">
        ${prev ? `<a class="btn" href="${href(prev)}">⏮ <span>Previous</span></a>` : `<button class="btn" disabled>⏮ <span>Previous</span></button>`}
        <span class="player-count">${idx + 1} / ${list.length}</span>
        ${next
          ? `<a class="btn primary" href="${href(next)}"><span>${next.season.id !== season.id ? "Next season" : "Next"}</span> ⏭</a>`
          : `<a class="btn" href="${backHref}"><span>Finished</span> ✓</a>`}
      </nav>
    </div>`;

  const onKey = (e) => {
    if (e.target.closest?.("input, textarea")) return;
    if (e.key === "ArrowLeft" && prev) location.hash = href(prev);
    else if (e.key === "ArrowRight" && next) location.hash = href(next);
    else if (e.key === "Escape" && !document.fullscreenElement) location.hash = backHref;
  };
  document.addEventListener("keydown", onKey);

  document.getElementById("fs")?.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  });

  return {
    destroy() {
      document.removeEventListener("keydown", onKey);
      // Leave browser full screen only when leaving the player entirely.
      if (document.fullscreenElement && !location.hash.startsWith("#/watch")) document.exitFullscreen().catch(() => {});
    },
  };
}
