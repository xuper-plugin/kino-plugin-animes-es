// The subtitles the hoster brings reach the stream of a Voe copy.
import test from "node:test";
import assert from "node:assert/strict";

let answer = {};
globalThis.kino = {
  lang: "es",
  config: { get: () => undefined },
  storage: { get: () => null, set() {}, remove() {}, keys: () => [] },
  fetch: () => new Promise(() => {}),
  plugins: { call: async () => answer },
  sleep: async () => {},
  log: Object.assign(() => {}, { report() {} }),
  error: (code, message, opts = {}) => Object.assign(new Error(message), { code, ...opts }),
};
const plugin = await import("../src/plugin.js");
const REF = "v:https://voe.sx/e/abcdef123456";

test("a Voe copy carries the resolver's subtitles that have lang and url", async () => {
  answer = { streams: [{ url: "https://cdn.test/a.m3u8", kind: "hls" }], subtitles: [{ lang: "es", url: "https://cdn.test/es.vtt" }, { lang: "en" }] };
  assert.deepEqual((await plugin.resolve(REF)).subtitles, [{ lang: "es", url: "https://cdn.test/es.vtt" }]);
});

test("without tracks there is no subtitles field", async () => {
  answer = { streams: [{ url: "https://cdn.test/a.m3u8", kind: "hls" }] };
  assert.equal("subtitles" in (await plugin.resolve(REF)), false);
});
