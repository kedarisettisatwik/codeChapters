import { test } from "node:test";
import assert from "node:assert/strict";
import { SCENES } from "../src/views/scenes.js";
import { CATALOG } from "../src/catalog.js";

test("every catalog course has one banner scene, and it draws cleanly from start to end", () => {
  assert.deepEqual(SCENES.map((s) => s.id).sort(), CATALOG.map((c) => c.id).sort());
  for (const s of SCENES) {
    assert.equal(s.code.length, 3);
    for (let l = 0; l <= s.len; l += 0.05) assert.doesNotMatch(s.draw(l), /NaN|undefined|Infinity/, `${s.id} at ${l}`);
  }
});
