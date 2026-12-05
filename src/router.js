/* Tiny hash router: #/path?query. Works on any static host without rewrites. */
export function route() {
  const h = location.hash.replace(/^#/, "") || "/";
  const [path, q = ""] = h.split("?");
  return { path, params: new URLSearchParams(q) };
}
export const qs = (name) => route().params.get(name);

export const link = {
  home: () => "#/",
  course: (c, s) => `#/course?id=${encodeURIComponent(c)}` + (s ? `&season=${encodeURIComponent(s)}` : ""),
  watch: (c, s, e) => `#/watch?course=${encodeURIComponent(c)}&season=${encodeURIComponent(s)}&episode=${encodeURIComponent(e)}`,
  login: () => "#/admin/login",
  admin: () => "#/admin",
};
