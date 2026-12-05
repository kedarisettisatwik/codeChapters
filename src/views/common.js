import { link } from "../router.js";
import { logo, icon } from "../icons.js";
import { esc, plural } from "../utils.js";

export const topbar = (right = "") =>
  `<header class="topbar"><div class="topbar-in">${logo(link.home())}<div class="spacer"></div>${right}</div></header>`;

export const adminLink = () =>
  `<a class="icon-link" href="${link.login()}" aria-label="Admin" title="Admin">${icon("lock")}</a>`;

/** The featured course written as a few lines of code, from its real seasons. */
export function codeWindow(course) {
  const s = (t) => `<span class="tk-s">"${esc(t)}"</span>`;
  const seasons = course.seasons.slice(0, 4);
  const lines = [
    `<span class="tk-k">const</span> course = <span class="tk-f">chapters</span>(${s(course.title)});`,
    "",
    ...seasons.map((x, i) =>
      `course.<span class="tk-f">season</span>(<span class="tk-n">${i + 1}</span>, ${s(x.title)}); <span class="tk-c">// ${plural(x.episodes.length, "episode")}</span>`),
    ...(course.seasons.length > 4 ? [`<span class="tk-c">// +${course.seasons.length - 4} more</span>`] : []),
    "",
    `course.<span class="tk-f">play</span>();<span class="caret"></span>`,
  ];
  return `
    <div class="code-win" aria-hidden="true">
      <div class="code-bar"><i></i><i></i><i></i><span>${esc(course.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "course")}.js</span></div>
      <ol class="code">${lines.map((l, i) => `<li style="--i:${i}"><span>${l || " "}</span></li>`).join("")}</ol>
    </div>`;
}

