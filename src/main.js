import "./style.css";
import { route } from "./router.js";
import { configMissing } from "./firebase.js";
import { esc } from "./utils.js";
import { mark, icon } from "./icons.js";
import "./pwa.js";
import { startParticles } from "./particles.js";

const loader = `<div class="loading" aria-label="Loading"><span class="loader">${mark(40)}</span></div>`;
const failBox = (msg) => `<div class="loading"><span class="fail">${icon("alert", 24)}</span>${msg}</div>`;

// Splash stays at least long enough for its logo animation to read, then fades.
const bootAt = performance.now();
function hideSplash() {
  const s = document.getElementById("splash");
  if (!s || s.dataset.leaving) return;
  s.dataset.leaving = "1";
  setTimeout(() => { s.classList.add("out"); setTimeout(() => s.remove(), 500); }, Math.max(0, 1300 - (performance.now() - bootAt)));
}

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
    app.innerHTML = failBox(`<p>Firebase config missing: ${esc(configMissing.join(", "))}<br>Copy <code>.env.example</code> to <code>.env</code> and fill it in</p>`);
    hideSplash();
    return;
  }

  app.innerHTML = loader;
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
    app.innerHTML = failBox(`<p>Something went wrong loading this page<br><small>${esc(e.message || e)}</small></p><a class="btn" href="#/">${icon("back")}Home</a>`);
  }
  if (!stale()) hideSplash();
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
startParticles();
