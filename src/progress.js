/*
 * Watch progress, kept in this browser only (users have no accounts).
 * Instagram embeds can't report playback, so "progress" means which episode you reached.
 *
 *   localStorage["cc.progress"] = { [courseId]: { seasonId, episodeId, title, label, index, total, watched: [episodeId], at, done } }
 */
const KEY = "cc.progress";

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function write(all) {
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private mode or full: progress just isn't kept */ }
}

export const getProgress = (courseId) => read()[courseId] || null;

/** Record that an episode was opened. `index` is 0-based within the whole course playlist. */
export function markWatching(courseId, { seasonId, episodeId, title, label, index, total }) {
  const all = read();
  const prev = all[courseId];
  const watched = new Set(prev?.watched || []);
  watched.add(episodeId);
  all[courseId] = {
    seasonId, episodeId, title, label, index, total,
    watched: [...watched].slice(-500),
    at: Date.now(),
    done: index >= total - 1 && watched.size >= total,
  };
  write(all);
}

export function forget(courseId) {
  const all = read();
  delete all[courseId];
  write(all);
}

/** Courses in progress, most recent first. Finished courses are left out. */
export const continueList = () =>
  Object.entries(read())
    .filter(([, p]) => !p.done)
    .sort((a, b) => b[1].at - a[1].at)
    .map(([courseId, p]) => ({ courseId, ...p }));
