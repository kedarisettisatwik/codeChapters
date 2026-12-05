import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.document = { addEventListener() {} }; // utils.js registers a listener on import
const { videoSource: v } = await import("../src/utils.js");

test("recognises the link types admins paste", () => {
  assert.equal(v("https://youtube.com/shorts/abcDEF12345?feature=share").kind, "youtube");
  assert.equal(v("https://youtu.be/abcDEF12345").id, "abcDEF12345");
  assert.equal(v("https://www.youtube.com/watch?v=abcDEF12345").kind, "youtube");
  assert.equal(v("https://www.instagram.com/reel/C0abc/").kind, "instagram");
  assert.equal(v("https://www.instagram.com/someone/reel/C0abc/?igsh=1").kind, "instagram");
  assert.equal(v("https://cdn.example.com/ep1.mp4").kind, "file");
  assert.equal(v("https://firebasestorage.googleapis.com/v0/b/x/o/a?alt=media").kind, "file");
});

test("rejects links it can't play", () => {
  assert.equal(v("http://cdn.example.com/ep1.mp4"), null);
  assert.equal(v("javascript:alert(1)"), null);
  assert.equal(v("https://example.com/page"), null);
});
