import assert from 'node:assert/strict';
import { access, mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { build } from '../build.mjs';

const make = async (files) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'portfolio-'));
  const content = path.join(dir, 'content'), out = path.join(dir, 'dist');
  for (const [name, data] of Object.entries({ 'profile.json': { name: 'Test' }, ...files })) {
    const file = path.join(content, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, Buffer.isBuffer(data) || typeof data === 'string' ? data : JSON.stringify(data));
  }
  return { content, out, site: async () => JSON.parse(await readFile(path.join(out, 'data/site.json'), 'utf8')) };
};

test('the real content builds without warnings', async () => {
  const out = path.join(await mkdtemp(path.join(os.tmpdir(), 'portfolio-')), 'dist');
  assert.deepEqual((await build({ out })).warnings, []);
});
test('a nearly empty project still gives the UI every field', async () => {
  const t = await make({ 'projects/a.json': { title: 'A' } });
  await build(t);
  const [p] = (await t.site()).projects;
  assert.equal(p.id, 'a'); assert.deepEqual(p.parts, []); assert.deepEqual(p.gallery, []); assert.equal(p.cover, '');
});
test('hidden entries stay out and numbered ones come first', async () => {
  const t = await make({ 'projects/a.json': { title: 'A', year: 2024 }, 'projects/b.json': { title: 'B', year: '2026' }, 'projects/c.json': { title: 'C', order: 1 }, 'projects/d.json': { title: 'D', hidden: true } });
  await build(t);
  assert.deepEqual((await t.site()).projects.map((p) => p.title), ['C', 'B', 'A']);
});
test('photos are resized and lose their metadata', async () => {
  const photo = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: 'red' } }).withExif({ IFD0: { Copyright: 'secret' } }).jpeg().toBuffer();
  const t = await make({ 'uploads/My Photo.JPG': photo, 'projects/a.json': { title: 'A', cover: '/uploads/My Photo.JPG' } });
  await build(t);
  const meta = await sharp(path.join(t.out, (await t.site()).projects[0].cover)).metadata();
  assert.equal(meta.width, 1600); assert.equal(meta.format, 'webp'); assert.equal(meta.exif, undefined);
});
test('missing, unsupported and outside files only warn', async () => {
  const t = await make({ 'uploads/x.heic': 'x', 'projects/a.json': { title: 'A', cover: '/uploads/no.jpg', gallery: ['/uploads/x.heic', '/uploads/../profile.json'] } });
  const r = await build(t);
  assert.equal(r.warnings.length, 3); assert.deepEqual((await t.site()).projects[0].gallery, []);
  assert.deepEqual(await readdir(path.join(t.out, 'media')), []);
});
test('bad content stops the build, names the file and keeps the old site', async () => {
  const t = await make({});
  await build(t);
  await mkdir(path.join(t.content, 'projects'), { recursive: true });
  await writeFile(path.join(t.content, 'projects/a.json'), '{oops');
  await writeFile(path.join(t.content, 'projects/b.json'), JSON.stringify({ title: 'B', code: 'javascript:alert(1)' }));
  await assert.rejects(build(t), (e) => e.problems.length === 2 && e.problems.every((p) => p.includes('projects/')));
  await access(path.join(t.out, 'index.html'));
});
test('text from the profile is escaped in the page head', async () => {
  const t = await make({ 'profile.json': { name: '<b>$&', intro: '"x"' } });
  await build(t);
  const html = await readFile(path.join(t.out, 'index.html'), 'utf8');
  assert.match(html, /<title>&lt;b&gt;\$&amp; \| Portfolio/); assert.match(html, /content="&quot;x&quot;"/);
});
