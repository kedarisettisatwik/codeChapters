import { getCourseTree, playlist } from "../db.js";
import { link, qs } from "../router.js";
import { esc, byOrder, videoSource } from "../utils.js";
import { icon } from "../icons.js";
import { markWatching } from "../progress.js";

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
    app.innerHTML = `<div class="player"><div class="player-msg">${icon("alert", 28)}<p>Episode not found</p><a class="btn" href="${link.home()}">${icon("back")}All courses</a></div></div>`;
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
  const label = `S${seasonNo} E${epNo}`;
  markWatching(course.id, { seasonId: season.id, episodeId: episode.id, title: episode.title, label, index: idx, total: list.length });

  const video = videoSource(episode.reelUrl);
  const canFullscreen = !!document.documentElement.requestFullscreen;

  app.innerHTML = `
    <div class="player">
      <header class="player-top">
        <a class="icon-btn" href="${backHref}" aria-label="Back to course">${icon("back")}<span>Back</span></a>
        <div class="player-title">
          <strong>${esc(episode.title)}</strong>
          <small class="mono">${esc(course.title)} · ${label}</small>
        </div>
        ${canFullscreen ? `<button class="icon-btn" id="fs" aria-label="Toggle full screen" title="Full screen">${icon("expand")}</button>` : `<span class="icon-btn ghost"></span>`}
      </header>

      <div class="player-stage">
        ${!video
          ? `<div class="player-msg">${icon("alert", 28)}<p>This episode's video link isn't valid</p><small class="mono">${esc(episode.reelUrl)}</small></div>`
          : video.kind === "file"
          ? `<div class="reel-box dark"><video id="vid" src="${esc(video.src)}" autoplay playsinline controls preload="auto"></video>
               <button class="unmute" id="unmute" hidden>${icon("volume")}Tap for sound</button></div>`
          : `<div class="reel-box${video.kind === "youtube" ? " dark" : ""}"><iframe src="${esc(video.src)}" title="${esc(episode.title)}" allowfullscreen scrolling="no"
               allow="autoplay; encrypted-media; clipboard-write; picture-in-picture; fullscreen"></iframe></div>`}
      </div>

      <nav class="player-controls">
        ${prev ? `<a class="btn" href="${href(prev)}" aria-label="Previous episode">${icon("prev")}<span>Previous</span></a>` : `<button class="btn" disabled aria-label="Previous episode">${icon("prev")}<span>Previous</span></button>`}
        <span class="player-count mono">${idx + 1}/${list.length}<span class="bar"><span style="width:${((idx + 1) / list.length) * 100}%"></span></span></span>
        ${next
          ? `<a class="btn primary" href="${href(next)}" aria-label="Next episode"><span>${next.season.id !== season.id ? "Next season" : "Next"}</span>${icon("next")}</a>`
          : `<a class="btn primary" href="${backHref}"><span>Finished</span>${icon("check")}</a>`}
      </nav>
    </div>`;

  const onKey = (e) => {
    if (e.target.closest?.("input, textarea")) return;
    if (e.key === "ArrowLeft" && prev) location.hash = href(prev);
    else if (e.key === "ArrowRight" && next) location.hash = href(next);
    else if (e.key === "Escape" && !document.fullscreenElement) location.hash = backHref;
  };
  document.addEventListener("keydown", onKey);

  // Direct video files: play with sound if the browser allows it, otherwise muted with a "Tap for sound" button.
  // When an episode ends, go straight to the next one, like a reel feed.
  const vid = document.getElementById("vid");
  if (vid) {
    const unmute = document.getElementById("unmute");
    vid.play().catch(() => { vid.muted = true; unmute.hidden = false; return vid.play(); }).catch(() => {});
    unmute.onclick = () => { vid.muted = false; unmute.hidden = true; };
    vid.addEventListener("ended", () => { if (next) location.hash = href(next); });
  }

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
