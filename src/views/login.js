import { link } from "../router.js";
import { currentUser, isAdmin, signIn } from "../auth.js";
import { logo, icon } from "../icons.js";

export default async function login(app, stale) {
  const user = await currentUser();
  if (stale()) return;
  if (isAdmin(user)) { location.hash = link.admin(); return; }

  document.title = "Admin sign in · codeChapters";
  app.innerHTML = `
    <div class="center-box">
      <form class="login-card" id="form" novalidate>
        ${logo(link.home())}
        <h1>Admin sign in</h1>
        <p class="muted small">Post and edit courses, seasons and episodes</p>
        <label for="email">Email</label>
        <div class="field">${icon("mail", 16)}<input id="email" type="email" autocomplete="username" required></div>
        <label for="password">Password</label>
        <div class="field">${icon("lock", 16)}<input id="password" type="password" autocomplete="current-password" required></div>
        <button class="btn primary block" type="submit" id="submit">Sign in</button>
        <a class="crumb center" href="${link.home()}">${icon("back", 16)}Back to courses</a>
        <div class="error" id="err" role="alert"></div>
      </form>
    </div>`;

  const form = document.getElementById("form");
  const err = document.getElementById("err");
  const btn = document.getElementById("submit");
  form.onsubmit = async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    const pw = form.password.value;
    if (!email || !pw) { err.textContent = "Enter your email and password"; return; }
    btn.disabled = true; btn.textContent = "Signing in…"; err.textContent = "";
    const res = await signIn(email, pw);
    btn.disabled = false; btn.textContent = "Sign in";
    if (res.ok) location.hash = link.admin();
    else err.textContent = res.error;
  };
}
