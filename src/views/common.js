import { link } from "../router.js";
export const topbar = (right = "") =>
  `<header class="topbar"><a class="brand" href="${link.home()}">code<span>Chapters</span></a><div class="spacer"></div>${right}</header>`;
