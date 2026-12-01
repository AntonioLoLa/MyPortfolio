/**
 * Guards for the published content: the GitHub snapshot is well-formed and public-only,
 * and every repository the site names or links is one the public snapshot knows, so a
 * private repository can never be linked, whatever its name.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFile(path.join(root, p), 'utf8');

const snapshot = JSON.parse(await read('src/data/github.json'));
const manifest = await read('src/content/projects.ts');

test('snapshot is well-formed', () => {
  assert.equal(typeof snapshot.syncedAt, 'string');
  assert.ok(!Number.isNaN(Date.parse(snapshot.syncedAt)));
  assert.ok(Array.isArray(snapshot.repos) && snapshot.repos.length > 0);
  for (const r of snapshot.repos) {
    assert.match(r.url, /^https:\/\/github\.com\/AntonioLoLa\//, r.name);
    assert.equal(typeof r.pushedAt, 'string', r.name);
    assert.equal(typeof r.signals, 'object', r.name);
  }
});

test('snapshot contains no private repositories', () => {
  for (const r of snapshot.repos) {
    assert.ok(!('private' in r) || r.private === false, r.name);
  }
});

test('every curated repository is present in the snapshot', () => {
  const names = new Set(snapshot.repos.map((r) => r.name));
  const curated = [...manifest.matchAll(/repo:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(curated.length > 0);
  for (const name of curated) assert.ok(names.has(name), `${name} missing from snapshot — renamed or made private?`);
});

test('every GitHub repository linked from published content is public', async () => {
  const known = new Set(snapshot.repos.map((r) => r.name.toLowerCase()));
  const files = ['messages/en.json', 'messages/es.json'];
  for (const dir of ['src/app', 'src/components', 'src/content', 'src/lib']) {
    for (const f of await readdir(path.join(root, dir), { recursive: true })) {
      if (/\.(tsx?|json)$/.test(f)) files.push(path.join(dir, f));
    }
  }
  let links = 0;
  for (const f of files) {
    const text = await read(f);
    for (const m of text.matchAll(/github\.com\/AntonioLoLa\/([A-Za-z0-9._-]+)/gi)) {
      const name = m[1].replace(/\.git$|\.+$/, '');
      links++;
      assert.ok(known.has(name.toLowerCase()), `${f} links ${name}, which is not a public repository`);
    }
  }
  assert.ok(links > 0, 'no repository links found: has the URL format changed?');
});

test('both locales define the same message keys', async () => {
  const keys = (obj, prefix = '') =>
    Object.entries(obj).flatMap(([k, v]) =>
      v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    );
  const en = keys(JSON.parse(await read('messages/en.json'))).sort();
  const es = keys(JSON.parse(await read('messages/es.json'))).sort();
  assert.deepEqual(es, en);
});
