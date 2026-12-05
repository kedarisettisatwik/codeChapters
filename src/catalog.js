/*
 * The 13 fixed courses. Title, description, cover and PDF live here; Firestore only holds
 * each course's status (Coming soon / Published) and its seasons and episodes.
 * To add a PDF: paste the Google Drive share link into `pdf` (Drive: Share > Anyone with the link).
 */
export const CATALOG = [
  { id: "blockchain", title: "Blockchain", description: "Blocks, hashes, consensus and smart contracts, from the first block to real-world chains", pdf: "" },
  { id: "cloud-computing", title: "Cloud Computing", description: "IaaS, PaaS and SaaS, virtualisation, scaling and storage in the cloud", pdf: "" },
  { id: "computer-networks", title: "Computer Networks", description: "The OSI and TCP/IP models, routing, addressing and the protocols that move data", pdf: "" },
  { id: "dbms", title: "DBMS", description: "Relational models, SQL, normalisation, indexing and transactions", pdf: "" },
  { id: "devops", title: "DevOps", description: "CI/CD pipelines, containers, infrastructure as code and monitoring", pdf: "" },
  { id: "data-science-ml", title: "Data Science and Machine Learning", description: "Statistics, data wrangling, models and how to evaluate them", pdf: "" },
  { id: "java", title: "Java", description: "Syntax, classes, collections, exceptions and threads in Java", pdf: "" },
  { id: "javascript", title: "JavaScript", description: "Closures, promises, the event loop and the DOM", pdf: "" },
  { id: "nodejs", title: "Node.js", description: "JavaScript on the server: the event loop, modules, files and APIs", pdf: "" },
  { id: "oops", title: "OOPS", description: "Classes, objects, inheritance, polymorphism, abstraction and encapsulation", pdf: "" },
  { id: "operating-systems", title: "Operating Systems", description: "Processes, threads, scheduling, memory and file systems", pdf: "" },
  { id: "react", title: "React JS", description: "Components, props, state, hooks and building interfaces with React", pdf: "" },
  { id: "system-design", title: "System Design", description: "Scaling, load balancing, caching, databases and the trade-offs between them", pdf: "" },
].map((c, i) => ({ ...c, order: i + 1, cover: `covers/${c.id}.webp` }));

const byId = new Map(CATALOG.map((c) => [c.id, c]));

/** Turns a Drive share link into a direct download link; other links pass through. */
export function pdfLink(url) {
  const m = String(url || "").match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([A-Za-z0-9_-]{10,})/);
  return m ? `https://drive.google.com/uc?export=download&id=${m[1]}` : /^https:\/\//.test(url || "") ? url : "";
}

/** Firestore course + its catalog entry. Courses not in the catalog are dropped. */
export function withCatalog(doc) {
  const c = doc && byId.get(doc.id);
  if (!c) return null;
  const base = typeof document !== "undefined" ? document.baseURI : "https://example.com/";
  return { ...doc, title: c.title, description: c.description, order: c.order,
    thumbnailUrl: new URL(c.cover, base).href, pdf: pdfLink(c.pdf) };
}

export const fromCatalog = (list) => list.map(withCatalog).filter(Boolean);
