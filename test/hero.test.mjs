import { test } from "node:test";
import assert from "node:assert/strict";
import { SCENES } from "../src/views/hero.js";
import { CATALOG } from "../src/catalog.js";

test("every banner scene belongs to a catalog course and draws cleanly from start to end", () => {
  const ids = new Set(CATALOG.map((c) => c.id));
  for (const s of SCENES) {
    assert.ok(ids.has(s.id), s.id);
    assert.equal(s.code.length, 3);
    for (let l = 0; l <= s.len; l += 0.05) assert.doesNotMatch(s.draw(l), /NaN|undefined|Infinity/, `${s.id} at ${l}`);
  }
});
