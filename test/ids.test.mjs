// The ids and the year the addon states reach Kino's items (search, details, episodes); none are invented.
import test from "node:test";
import assert from "node:assert/strict";

const store = new Map();
const METAS = [
  { id: "animeav1:one-piece-1999", type: "series", name: "One Piece", imdb_id: "tt0388629", moviedb_id: 37854 },
  { id: "animeav1:kimetsu-movie-mugen", type: "movie", name: "Kimetsu Movie", releaseInfo: "2020-10-16", tmdb_id: 635302 },
  { id: "tioanime:naruto", type: "movie", name: "Naruto (type wrong)", moviedb_id: 20 }, // series by slug, "movie" by addon: no tmdb
  { id: "latanime:bleach-1800", name: "Bleach", imdb_id: "bad" }, // 1800 is no year
];
globalThis.kino = {
  lang: "es", config: { get: () => undefined },
  storage: { get: (k) => (store.has(k) ? store.get(k) : null), set: (k, v) => { store.set(k, v); }, remove: (k) => { store.delete(k); }, keys: () => [...store.keys()] },
  fetch: async (url) => ({ ok: true, status: 200, json: async () => (url.includes("/meta/") ? { meta: { ...METAS[0], videos: [{ id: "x:1:1", season: 1, number: 1 }] } } : { metas: METAS }) }),
  sleep: async () => {}, log() {}, error: (c, m, o = {}) => Object.assign(new Error(m), { code: c, ...o }),
};
const plugin = await import("../src/plugin.js");

test("home items carry ids and a string year when the addon states them", async () => {
  const r = (await plugin.home()).flatMap((row) => row.items);
  const by = (t) => r.find((i) => i.title.startsWith(t));
  assert.deepEqual(by("One Piece").ids, { imdb: "tt0388629", tmdb: 37854 });
  assert.equal(by("One Piece").year, "1999");
  assert.deepEqual(by("Kimetsu").ids, { tmdb: 635302 });
  assert.equal(by("Kimetsu").year, "2020");
  assert.equal(by("Naruto").ids, undefined);
  assert.equal(by("Bleach").ids, undefined);
  assert.equal(by("Bleach").year, undefined);
});

test("episodes and details carry the title's ids and year", async () => {
  const e = await plugin.episodes("i:series:animeav1:one-piece-1999");
  assert.deepEqual(e.series.ids, { imdb: "tt0388629", tmdb: 37854 });
  assert.equal(e.series.year, "1999");
  assert.deepEqual((await plugin.details("i:series:animeav1:one-piece-1999")).ids, e.series.ids);
});
