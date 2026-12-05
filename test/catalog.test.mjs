import { test } from "node:test";
import assert from "node:assert/strict";
import { CATALOG, pdfLink, withCatalog } from "../src/catalog.js";

test("13 courses with unique ids and covers", () => {
  assert.equal(CATALOG.length, 13);
  assert.equal(new Set(CATALOG.map((c) => c.id)).size, 13);
});

test("Drive share links become direct downloads", () => {
  const d = "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMn";
  assert.equal(pdfLink("https://drive.google.com/file/d/1AbCdEfGhIjKlMn/view?usp=sharing"), d);
  assert.equal(pdfLink("https://drive.google.com/open?id=1AbCdEfGhIjKlMn"), d);
  assert.equal(pdfLink(""), "");
  assert.equal(pdfLink("javascript:alert(1)"), "");
});

test("courses outside the catalog are dropped, catalog fields win", () => {
  assert.equal(withCatalog({ id: "old-test-course" }), null);
  const c = withCatalog({ id: "java", title: "x", published: true });
  assert.equal(c.title, "Java");
  assert.equal(c.published, true);
  assert.match(c.thumbnailUrl, /covers\/java\.webp$/);
  assert.equal(c.pdf, "");
  assert.equal(withCatalog({ id: "java", pdfUrl: "https://drive.google.com/file/d/1AbCdEfGhIjKlMn/view" }).pdf,
    "https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMn");
});
