/*
 * Firestore data layer.
 *
 *   courses/{courseId}                                   { title, description, thumbnailUrl, order, published, comingSoon, createdAt, updatedAt }
 *   plus pdfUrl (Drive or https link). courseId is one of the 13 ids in catalog.js; title and cover come from there
 *   courses/{courseId}/seasons/{seasonId}                { title, order }
 *   courses/{courseId}/seasons/{seasonId}/episodes/{id}  { title, reelUrl, order }
 */
import {
  collection, doc, getDoc, getDocs, query, where, orderBy, writeBatch, serverTimestamp,
} from "firebase/firestore/lite";
import { db } from "./firebase.js";
import { CATALOG, withCatalog, fromCatalog } from "./catalog.js";

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);
const coursesCol = () => collection(db, "courses");
const seasonsCol = (cid) => collection(db, "courses", cid, "seasons");
const episodesCol = (cid, sid) => collection(db, "courses", cid, "seasons", sid, "episodes");

/** Fresh Firestore ids for new items, created client-side before saving. */
export const newSeasonId = (cid) => doc(seasonsCol(cid)).id;
export const newEpisodeId = (cid, sid) => doc(episodesCol(cid, sid)).id;

// Small in-memory cache so Next/Previous don't refetch the whole course.
const treeCache = new Map();
export const clearCache = () => treeCache.clear();

/** Published courses for the user view. */
export async function listPublishedCourses() {
  // Filter only (no orderBy) so no composite index is needed; sort here.
  const snap = await getDocs(query(coursesCol(), where("published", "==", true)));
  return fromCatalog(snap.docs.map((d) => ({ id: d.id, ...d.data() }))).sort(byOrder);
}

/** Courses marked Coming soon: card details only, their seasons stay unreadable. */
export async function listComingSoon() {
  try {
    const snap = await getDocs(query(coursesCol(), where("comingSoon", "==", true)));
    return fromCatalog(snap.docs.map((d) => ({ id: d.id, ...d.data() }))).filter((c) => !c.published).sort(byOrder);
  } catch (e) {
    if (e?.code === "permission-denied") return []; // rules without comingSoon not yet deployed
    throw e;
  }
}

/** All courses, drafts included (admin only; rules reject other callers). */
export async function listAllCourses() {
  const snap = await getDocs(query(coursesCol(), orderBy("order")));
  return fromCatalog(snap.docs.map((d) => ({ id: d.id, ...d.data() }))).sort(byOrder);
}

/** Admin only: create any of the 13 catalog courses that aren't in Firestore yet, as Coming soon. */
export async function ensureCatalog(existing) {
  const have = new Set(existing.map((c) => c.id));
  const missing = CATALOG.filter((c) => !have.has(c.id));
  if (!missing.length) return false;
  const batch = writeBatch(db);
  missing.forEach((c) => batch.set(doc(db, "courses", c.id), {
    title: c.title, description: c.description, thumbnailUrl: "", order: c.order,
    published: false, comingSoon: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  }));
  await batch.commit();
  return true;
}

/** A course with its seasons and episodes, all sorted by order. Returns null if missing or not readable. */
export async function getCourseTree(courseId, { fresh = false } = {}) {
  if (!fresh && treeCache.has(courseId)) return treeCache.get(courseId);
  let snap;
  try {
    snap = await getDoc(doc(db, "courses", courseId));
  } catch (e) {
    if (e?.code === "permission-denied") return null; // draft course, viewer isn't admin
    throw e;
  }
  const course = snap.exists() ? withCatalog({ id: snap.id, ...snap.data(), seasons: [] }) : null;
  if (!course) return null;
  let seasonSnap;
  try {
    seasonSnap = await getDocs(query(seasonsCol(courseId), orderBy("order")));
  } catch (e) {
    if (e?.code !== "permission-denied") throw e;
    return course; // Coming soon: visitors can see the course but not its episodes yet
  }
  course.seasons = await Promise.all(seasonSnap.docs.map(async (s) => {
    const epSnap = await getDocs(query(episodesCol(courseId, s.id), orderBy("order")));
    return { id: s.id, ...s.data(), episodes: epSnap.docs.map((e) => ({ id: e.id, ...e.data() })) };
  }));
  course.seasons.sort(byOrder);
  treeCache.set(courseId, course);
  return course;
}

/** Episodes flattened in watch order: season order, then episode order. */
export function playlist(course) {
  const out = [];
  [...course.seasons].sort(byOrder).forEach((season) =>
    [...season.episodes].sort(byOrder).forEach((episode) => out.push({ season, episode })));
  return out;
}

/**
 * Save a whole course tree. `original` is the tree as it was loaded (or null for a new
 * course) and is used to delete seasons/episodes the admin removed.
 */
export async function saveCourseTree(course, original) {
  const batch = writeBatch(db);
  const cref = doc(db, "courses", course.id);
  const data = {
    title: course.title.trim(),
    description: (course.description || "").trim(),
    thumbnailUrl: (course.thumbnailUrl || "").trim(),
    order: Number(course.order) || 0,
    published: !!course.published,
    comingSoon: !course.published && !!course.comingSoon,
    pdfUrl: (course.pdfUrl || "").trim(),
    updatedAt: serverTimestamp(),
  };
  if (!original) data.createdAt = serverTimestamp();
  batch.set(cref, data, { merge: true });

  const keepSeasons = new Set(course.seasons.map((s) => s.id));
  for (const s of course.seasons) {
    batch.set(doc(cref, "seasons", s.id), { title: s.title.trim(), order: Number(s.order) || 0 });
    const keepEps = new Set(s.episodes.map((e) => e.id));
    for (const e of s.episodes) {
      batch.set(doc(cref, "seasons", s.id, "episodes", e.id),
        { title: e.title.trim(), reelUrl: e.reelUrl.trim(), order: Number(e.order) || 0 });
    }
    const origSeason = original?.seasons.find((x) => x.id === s.id);
    origSeason?.episodes.filter((e) => !keepEps.has(e.id))
      .forEach((e) => batch.delete(doc(cref, "seasons", s.id, "episodes", e.id)));
  }
  original?.seasons.filter((s) => !keepSeasons.has(s.id)).forEach((s) => {
    s.episodes.forEach((e) => batch.delete(doc(cref, "seasons", s.id, "episodes", e.id)));
    batch.delete(doc(cref, "seasons", s.id));
  });
  await batch.commit();
  clearCache();
}
