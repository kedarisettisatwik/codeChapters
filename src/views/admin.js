import { link } from "../router.js";
import { currentUser, isAdmin, signOut } from "../auth.js";
import {
  listAllCourses, ensureCatalog, getCourseTree, saveCourseTree, newSeasonId, newEpisodeId,
} from "../db.js";
import { esc, byOrder, videoSource, thumb, toast } from "../utils.js";
import { logo, icon } from "../icons.js";
import { pdfLink } from "../catalog.js";

// Shown under the PDF field: a test link once the URL is usable.
const pdfHint = (url) => {
  const u = pdfLink(url);
  if (!String(url || "").trim()) return "No PDF yet. In Drive: Share > Anyone with the link > Copy link";
  return u ? `<a class="link" href="${esc(u)}" target="_blank" rel="noopener">Test the download</a> · visitors get a Download PDF button` : "Link must start with https://";
};

export default async function admin(app, stale) {
  const user = await currentUser();
  if (stale()) return;
  if (!isAdmin(user)) { location.hash = link.login(); return; }

  document.title = "Admin dashboard · codeChapters";
  app.innerHTML = `
    <header class="topbar"><div class="topbar-in">
      ${logo(link.home())}<span class="badge">Admin</span>
      <div class="spacer"></div>
      <span class="muted small hide-sm">${esc(user.email)}</span>
      <a class="icon-link" href="${link.home()}" title="View site" aria-label="View site">${icon("eye")}</a>
      <button class="icon-link" id="signOut" title="Sign out" aria-label="Sign out">${icon("logout")}</button>
    </div></header>
    <div class="admin-layout">
      <aside class="panel">
        <div class="panel-head"><h2>Courses</h2><span class="muted small mono" id="courseCount"></span></div>
        <div class="course-list" id="courseList"><p class="muted">Loading…</p></div>
      </aside>
      <section class="panel" id="editor"><p class="muted">Loading…</p></section>
    </div>`;

  const $ = (id) => document.getElementById(id);
  let courses = [];          // summaries from Firestore
  let editing = null;        // course tree being edited
  let original = null;       // tree as loaded
  let dirty = false;
  let busy = false;

  const confirmDiscard = () => !dirty || confirm("You have unsaved changes. Discard them?");
  const clone = (x) => JSON.parse(JSON.stringify(x));

  async function loadList() {
    courses = await listAllCourses();
    if (await ensureCatalog(courses)) courses = await listAllCourses(); // first visit: create the 13 courses
    renderList();
  }

  async function open(id) {
    $("editor").innerHTML = `<p class="muted">Loading…</p>`;
    const tree = await getCourseTree(id, { fresh: true });
    if (!tree) { toast("Couldn't load that course"); return; }
    original = tree;
    editing = clone(tree);
    dirty = false;
    renderList(); renderEditor();
  }

  function renderList() {
    $("courseCount").textContent = `${courses.filter((c) => c.published).length}/${courses.length} live`;
    $("courseList").innerHTML = courses.map((c) => `
      <button data-id="${esc(c.id)}" class="${editing?.id === c.id ? "active" : ""}">
        ${thumb(c.thumbnailUrl, c.title)}
        <span class="grow"><strong>${esc(c.title)}</strong><br>
          <span class="status ${c.published ? "live" : "soon"}">${c.published ? "Published" : "Coming soon"}</span></span>
      </button>`).join("");
  }

  function renderEditor() {
    const c = editing;
    if (!c) { $("editor").innerHTML = `<div class="empty">${icon("layers", 28)}<p>Pick a course</p></div>`; return; }
    $("editor").innerHTML = `
      <div class="course-head">
        ${thumb(c.thumbnailUrl, c.title, "cover")}
        <div class="course-head-text">
          <h2>${esc(c.title)}</h2>
          <p class="muted small">${esc(c.description)}</p>
          <label for="pdfUrl">PDF link</label>
          <div class="field">${icon("download", 16)}<input id="pdfUrl" data-f="pdfUrl" type="url" value="${esc(c.pdfUrl || "")}" placeholder="Google Drive share link or https://…/file.pdf" maxlength="1000"></div>
          <p class="muted small" id="pdfHint">${pdfHint(c.pdfUrl)}</p>
          <label for="vis">Status</label>
          <select id="vis" data-f="visibility">
            <option value="soon" ${!c.published ? "selected" : ""}>Coming soon: course page and PDF shown, episodes locked</option>
            <option value="published" ${c.published ? "selected" : ""}>Published: episodes playable</option>
          </select>
        </div>
      </div>

      <h2 class="mt">Seasons and episodes</h2>
      <p class="muted small">Number boxes set the order. Next on the player carries on into the next season.<br>Video links: YouTube Shorts and direct .mp4 links autoplay inside the site. Instagram reels can't autoplay and their play button opens Instagram</p>
      ${byOrder(c.seasons).map((s) => {
        const si = c.seasons.indexOf(s);
        return `<div class="season-block">
          <div class="season-head">
            <input class="order" data-s="${si}" data-f="order" type="number" min="1" value="${s.order}" title="Season order">
            <input data-s="${si}" data-f="title" value="${esc(s.title)}" placeholder="Season title" maxlength="120">
            <button class="icon-link danger" data-act="delSeason" data-s="${si}" title="Delete season" aria-label="Delete season">${icon("trash", 16)}</button>
          </div>
          ${byOrder(s.episodes).map((e) => {
            const ei = s.episodes.indexOf(e);
            const bad = e.reelUrl && !videoSource(e.reelUrl);
            return `<div class="ep-row">
              <input class="order" data-s="${si}" data-e="${ei}" data-f="order" type="number" min="1" value="${e.order}" title="Episode order">
              <input data-s="${si}" data-e="${ei}" data-f="title" value="${esc(e.title)}" placeholder="Episode title" maxlength="160">
              <input class="${bad ? "bad" : ""}" data-s="${si}" data-e="${ei}" data-f="reelUrl" value="${esc(e.reelUrl)}" placeholder="YouTube Shorts, .mp4 or Instagram reel link">
              <button class="icon-link danger" data-act="delEp" data-s="${si}" data-e="${ei}" title="Delete episode" aria-label="Delete episode">${icon("x", 16)}</button>
            </div>`;
          }).join("") || `<p class="muted small pad">No episodes yet</p>`}
          <div class="pad"><button class="btn small" data-act="addEp" data-s="${si}">${icon("film", 16)}Add episode</button></div>
        </div>`;
      }).join("")}

      <div class="toolbar">
        <button class="btn" data-act="addSeason">${icon("plus")}Add season</button>
        <div class="grow"></div>
        <a class="btn" href="${link.course(c.id)}" target="_blank" rel="noopener">${icon("external")}Preview</a>
        <button class="btn primary" data-act="save" ${busy ? "disabled" : ""}>${icon("save")}${busy ? "Saving…" : "Save changes"}</button>
      </div>`;
  }

  function validate(c) {
    if ((c.pdfUrl || "").trim() && !pdfLink(c.pdfUrl)) return "The PDF link must start with https://";
    for (const s of c.seasons) {
      if (!s.title.trim()) return "Every season needs a title";
      for (const e of s.episodes) {
        if (!e.title.trim()) return `An episode in "${s.title}" has no title`;
        if (!videoSource(e.reelUrl)) return `"${e.title}" needs a YouTube, .mp4 or Instagram link`;
      }
    }
    return null;
  }

  // Live-edit fields into state.
  $("editor").addEventListener("input", (ev) => {
    const el = ev.target, f = el.dataset.f;
    if (!f || !editing) return;
    let target = editing;
    if (el.dataset.s !== undefined) target = target.seasons[+el.dataset.s];
    if (el.dataset.e !== undefined) target = target.episodes[+el.dataset.e];
    let v = el.value;
    if (f === "order") v = Number(v) || 0;
    if (f === "visibility") { target.published = v === "published"; target.comingSoon = v === "soon"; }
    else target[f] = v;
    dirty = true;
    if (f === "reelUrl") el.classList.toggle("bad", !!v && !videoSource(v));
    if (f === "pdfUrl") { el.classList.toggle("bad", !!v.trim() && !pdfLink(v)); $("pdfHint").innerHTML = pdfHint(v); }
  });
  // Re-sort once an order box loses focus.
  $("editor").addEventListener("change", (ev) => { if (ev.target.dataset.f === "order") renderEditor(); });

  $("editor").addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-act]");
    if (!b || !editing || busy) return;
    const c = editing, si = +b.dataset.s, ei = +b.dataset.e;
    const nextOrder = (arr) => Math.max(0, ...arr.map((x) => x.order || 0)) + 1;

    switch (b.dataset.act) {
      case "addSeason":
        c.seasons.push({ id: newSeasonId(c.id), title: `Season ${c.seasons.length + 1}`, order: nextOrder(c.seasons), episodes: [] });
        dirty = true; renderEditor(); break;
      case "delSeason":
        if (!confirm(`Delete "${c.seasons[si].title}" and all its episodes? This happens when you save.`)) return;
        c.seasons.splice(si, 1); dirty = true; renderEditor(); break;
      case "addEp": {
        const s = c.seasons[si];
        s.episodes.push({ id: newEpisodeId(c.id, s.id), title: "", reelUrl: "", order: nextOrder(s.episodes) });
        dirty = true; renderEditor();
        $("editor").querySelectorAll(`.ep-row [data-s="${si}"][data-f=title]`).forEach((x, i, all) => i === all.length - 1 && x.focus());
        break;
      }
      case "delEp":
        c.seasons[si].episodes.splice(ei, 1); dirty = true; renderEditor(); break;
      case "save": {
        const problem = validate(c);
        if (problem) { toast(problem); return; }
        busy = true; renderEditor();
        try {
          await saveCourseTree(c, original);
          dirty = false; toast("Saved");
          await loadList();
          busy = false;
          await open(c.id);
        } catch (e) {
          console.error(e);
          busy = false; renderEditor();
          toast(e.code === "permission-denied" ? "Not allowed: this account can't write. Check firestore.rules." : "Save failed: " + (e.code || e.message));
        }
        break;
      }
    }
  });

  $("courseList").addEventListener("click", (ev) => {
    const b = ev.target.closest("button[data-id]");
    if (!b || b.dataset.id === editing?.id || !confirmDiscard()) return;
    open(b.dataset.id);
  });
  $("signOut").onclick = async () => {
    if (!confirmDiscard()) return;
    dirty = false;
    await signOut();
    location.hash = link.login();
  };

  try {
    await loadList();
    if (courses[0]) await open(byOrder(courses)[0].id); else renderEditor();
  } catch (e) {
    console.error(e);
    $("editor").innerHTML = `<p class="error">Couldn't load courses: ${esc(e.code || e.message)}</p>`;
  }

  return {
    canLeave(silent) { return !dirty || (!silent && confirm("You have unsaved changes. Leave anyway?")); },
  };
}
