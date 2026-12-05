/* Install as an app (PWA). Chrome/Edge/Android give us a prompt; iPhone/iPad need Share > Add to Home Screen. */
import { icon } from "./icons.js";

let deferred = null;
const buttons = () => document.querySelectorAll("[data-install]");
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const canInstall = () => !standalone() && (!!deferred || isIOS);

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferred = e;
  buttons().forEach((b) => (b.hidden = false));
});
window.addEventListener("appinstalled", () => {
  deferred = null;
  buttons().forEach((b) => (b.hidden = true));
});

export const installButton = () =>
  `<button class="btn small install" data-install ${canInstall() ? "" : "hidden"}>${icon("download", 16)}<span>Install app</span></button>`;

export async function install() {
  if (deferred) {
    deferred.prompt();
    await deferred.userChoice.catch(() => {});
    deferred = null;
    buttons().forEach((b) => (b.hidden = true));
    return;
  }
  const d = document.createElement("dialog");
  d.className = "sheet";
  d.innerHTML = `
    <h2>Add codeChapters to your Home Screen</h2>
    <ol>
      <li>${icon("share")}<span>Tap <b>Share</b> in Safari's toolbar</span></li>
      <li>${icon("download")}<span>Choose <b>Add to Home Screen</b></span></li>
      <li>${icon("phone")}<span>Open it from your Home Screen like an app</span></li>
    </ol>
    <button class="btn primary block" value="close">Got it</button>`;
  d.querySelector("button").onclick = () => d.close();
  d.addEventListener("close", () => d.remove());
  document.body.append(d);
  d.showModal();
}

document.addEventListener("click", (e) => { if (e.target.closest("[data-install]")) install(); });

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
