import "./style.css";
import { route } from "./router.js";
import { configMissing } from "./firebase.js";
import { esc } from "./utils.js";

const VIEWS = {
  "/": () => import("./views/home.js"),
  "/course": () => import("./views/course.js"),
  "/watch": () => import("./views/watch.js"),
  "/admin/login": () => import("./views/login.js"),
  "/admin": () => import("./views/admin.js"),
};

const app = document.getElementById("app");
// A view may return { canLeave(): boolean, destroy(): void }.
let current = null;
let renderId = 0;

async function render() {
  const id = ++renderId;
  const { path } = route();
  current?.destroy?.();
  current = null;
  document.body.className = "";

  if (configMissing.length) {
    app.innerHTML = `<div class="loading">Firebase config missing: ${esc(configMissing.join(", "))}.<br>Copy <code>.env.example</code> to <code>.env</code> and fill it in.</div>`;
    return;
  }

  app.innerHTML = `<div class="loading">Loading…</div>`;
  const stale = () => id !== renderId;
  try {
    const mod = await (VIEWS[path] || VIEWS["/"])();
    if (stale()) return;
    const handle = await mod.default(app, stale);
    if (stale()) { handle?.destroy?.(); return; }
    current = handle || null;
  } catch (e) {
    console.error(e);
    if (stale()) return;
    app.innerHTML = `<div class="loading">Something went wrong loading this page.<br><small>${esc(e.message || e)}</small><br><a class="btn" href="#/">Home</a></div>`;
  }
  window.scrollTo(0, 0);
}

let lastHash = location.hash;
window.addEventListener("hashchange", () => {
  if (current?.canLeave && !current.canLeave()) {
    history.replaceState(null, "", lastHash || "#/"); // stay put
    return;
  }
  lastHash = location.hash;
  render();
});
window.addEventListener("beforeunload", (e) => {
  if (current?.canLeave && !current.canLeave(true)) { e.preventDefault(); e.returnValue = ""; }
});
render();
