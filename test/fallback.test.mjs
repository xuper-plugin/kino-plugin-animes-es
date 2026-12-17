// When the configured addon path answers 5xx, the same route is asked on the plain path (which serves every route, |onair too).
import test from "node:test";
import assert from "node:assert/strict";

const asked = [];
let configuredDown = true;
globalThis.kino = {
  lang: "es", config: { get: () => undefined },
  storage: { get: () => null, set() {}, remove() {}, keys: () => [] },
  fetch: async (url) => {
    asked.push(url);
    if (configuredDown && url.includes("/onAirCatalogs=")) return { ok: false, status: 502, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => ({ metas: [{ id: "animeav1:one-piece", type: "series", name: "One Piece" }] }) };
  },
  sleep: async () => {}, log() {}, error: (c, m, o = {}) => Object.assign(new Error(m), { code: c, ...o }),
};
const plugin = await import("../src/plugin.js");

test("a 502 on the configured path retries the same route on the plain path", async () => {
  const items = (await plugin.home()).flatMap((row) => row.items);
  assert.ok(items.some((i) => i.title === "One Piece"));
  const plain = asked.filter((u) => !u.includes("/onAirCatalogs="));
  assert.ok(plain.length > 0);
  for (const u of plain) assert.match(u, /^https:\/\/pigamer37\.alwaysdata\.net\/catalog\//);
});

test("a working configured path is not asked twice", async () => {
  configuredDown = false;
  asked.length = 0;
  await plugin.home();
  assert.ok(asked.length > 0 && asked.every((u) => u.includes("/onAirCatalogs=")));
});
