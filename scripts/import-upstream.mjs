// Unduh snapshot upstream (tidak diubah) lalu bangun indeks
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';

const VERSI = '2026-27'; // rilis terakhir manami-project sebelum diarsipkan
const URL_DATA = `https://github.com/manami-project/anime-offline-database/releases/download/${VERSI}/anime-offline-database-minified.json`;
const FILE = `database/upstream/${VERSI}.json`;
const HOST = { 'myanimelist.net':'mal', 'anilist.co':'anilist', 'anidb.net':'anidb', 'kitsu.app':'kitsu', 'kitsu.io':'kitsu', 'anime-planet.com':'animeplanet', 'simkl.com':'simkl', 'livechart.me':'livechart', 'anisearch.com':'anisearch', 'animenewsnetwork.com':'ann', 'animecountdown.com':'animecountdown' };

mkdirSync('database/upstream', { recursive: true });
if (!existsSync(FILE)) {
  const r = await fetch(URL_DATA);
  if (!r.ok) throw new Error(`Unduhan gagal: ${r.status}`);
  writeFileSync(FILE, Buffer.from(await r.arrayBuffer()));
}
const raw = readFileSync(FILE);
if (createHash('sha256').update(raw).digest('hex') !== '395be786fb2f98f1fca9e963911b9332110098a080e7e2569902bbc5641d1a41') throw new Error('Checksum upstream tidak cocok');
const { data } = JSON.parse(raw);
const overrides = JSON.parse(readFileSync('database/community/anime-overrides.json'));

const providerId = (url) => {
  const u = new URL(url);
  const p = HOST[u.hostname.replace(/^www\./, '')];
  const id = u.searchParams.get('id') ?? u.pathname.split('/').filter(Boolean).pop();
  return p && id ? `${p}:${id}` : null;
};
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

const list = data.map((a) => ({ ...a, ids: a.sources.map(providerId).filter(Boolean) }));
const hitung = {};
for (const a of list) { a.base = slugify(a.title) || 'anime'; hitung[a.base] = (hitung[a.base] ?? 0) + 1; }
const dipakai = new Set();
for (const a of list) {
  a.over = Object.assign({}, ...a.ids.map((i) => overrides[i]));
  let s = a.over.slug ?? a.base;
  if (hitung[a.base] > 1 && !a.over.slug) s += '-' + slugify(a.ids[0] ?? 'x');
  while (dipakai.has(s)) s += '-2';
  dipakai.add(s); a.slug = s; delete a.base;
}
const bySource = new Map(list.flatMap((a) => a.sources.map((u) => [u, a])));
for (const a of list) a.related = [...new Set(a.relatedAnime.map((u) => bySource.get(u)).filter((b) => b && b !== a))].map((b) => [b.slug, b.title]);

const ids = {}, tags = {};
list.forEach((a, n) => {
  for (const i of a.ids) (ids[i] ??= []).push(n);
  for (const t of a.tags) (tags[t] ??= []).push(n);
});
mkdirSync('public/search', { recursive: true });
mkdirSync('database/indexes', { recursive: true });
const tulis = (f, v) => writeFileSync(f, JSON.stringify(v));
tulis('public/search/index.json', list.map((a) => [a.slug, a.title, a.synonyms.join('|'), a.animeSeason?.year ?? '', a.type]));
tulis('public/search/ids.json', ids);
tulis('public/search/tags.json', tags);
tulis('database/indexes/anime.json', list.map(({ relatedAnime, picture, thumbnail, ...a }) => a));
console.log(`${list.length} anime, ${Object.keys(ids).length} ID provider`);
