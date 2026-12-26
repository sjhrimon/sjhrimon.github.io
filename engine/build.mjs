// Builds the website: content/ + ui/ -> dist/
// Content problems stop the build, so the last good version stays online.
import { createHash } from 'node:crypto';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { byDate, byOrder, readCertificate, readProfile, readProject } from './schema.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PHOTO = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.tif', '.tiff']);
const AS_IS = new Set(['.svg', '.pdf']);
const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export async function build({ content = path.join(ROOT, 'content'), ui = path.join(ROOT, 'ui'), out = path.join(ROOT, 'dist') } = {}) {
  const errors = [], warnings = [], done = new Map();
  const attempt = async (fn) => { try { return await fn(); } catch (e) { errors.push(e.message); return null; } };
  const json = async (file) => {
    const raw = await readFile(path.join(content, file), 'utf8');
    try { return JSON.parse(raw); } catch { throw new Error(`${file}: the file is not valid JSON`); }
  };
  const folder = async (name, read) => {
    const files = (await readdir(path.join(content, name)).catch(() => [])).filter((f) => f.endsWith('.json')).sort();
    const items = await Promise.all(files.map((f) => attempt(async () => {
      const raw = await json(`${name}/${f}`);
      return raw?.hidden === true ? null : read(raw, path.basename(f, '.json'));
    })));
    return items.filter(Boolean);
  };

  const profile = await attempt(async () => readProfile(await json('profile.json')));
  const projects = (await folder('projects', readProject)).sort(byOrder);
  const certificates = (await folder('certificates', readCertificate)).sort(byDate);
  if (errors.length) throw Object.assign(new Error('Content needs fixing'), { problems: errors });

  await rm(out, { recursive: true, force: true });
  await cp(ui, out, { recursive: true });
  await cp(path.join(ROOT, 'engine/connect.js'), path.join(out, 'connect.js'));
  await mkdir(path.join(out, 'media'), { recursive: true });
  await mkdir(path.join(out, 'data'), { recursive: true });

  // Only files that an entry uses are published. Photos are resized, turned
  // upright and saved as WebP, which also removes GPS and camera details.
  const uploads = path.join(content, 'uploads');
  const media = (ref, where) => {
    if (!ref) return '';
    if (!done.has(ref)) done.set(ref, (async () => {
      const rel = ref.replace(/^\/?uploads\//, ''), file = path.resolve(uploads, rel), ext = path.extname(file).toLowerCase();
      if (!file.startsWith(uploads + path.sep)) throw new Error('is outside the uploads folder');
      const input = await readFile(file).catch(() => { throw new Error('was not found'); });
      const kind = PHOTO.has(ext) ? '.webp' : AS_IS.has(ext) ? ext : null;
      if (!kind) throw new Error(`has an unsupported type (${ext || 'none'}); use JPG, PNG, WebP, SVG or PDF`);
      const data = kind === '.webp'
        ? await sharp(input).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()
        : input;
      const stem = path.basename(file, path.extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'file';
      const name = `media/${stem}-${createHash('sha256').update(data).digest('hex').slice(0, 8)}${kind}`;
      await writeFile(path.join(out, name), data);
      return name;
    })());
    return done.get(ref).catch((e) => { warnings.push(`${where}: "${ref}" ${e.message}`); return ''; });
  };
  for (const key of ['heroImage', 'aboutImage', 'cv']) profile[key] = await media(profile[key], 'profile');
  for (const p of projects) {
    p.cover = await media(p.cover, `projects/${p.id}`);
    p.gallery = (await Promise.all(p.gallery.map((g) => media(g, `projects/${p.id}`)))).filter(Boolean);
  }
  for (const c of certificates) c.file = await media(c.file, `certificates/${c.id}`);

  await writeFile(path.join(out, 'data/site.json'), JSON.stringify({ version: 1, profile, projects, certificates }));
  const index = path.join(out, 'index.html');
  const html = (await readFile(index, 'utf8'))
    .replace(/<title>.*?<\/title>/s, () => `<title>${escape(profile.fullName)} | Portfolio</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, start) => start + escape(profile.intro || profile.tagline));
  await writeFile(index, html);
  await writeFile(path.join(out, '404.html'), '<!DOCTYPE html><meta charset="utf-8"><title>Page not found</title><meta name="viewport" content="width=device-width"><p style="font:20px system-ui;padding:40px">This page does not exist. <a href="/">Go to the home page</a>.</p>');
  await writeFile(path.join(out, '.nojekyll'), '');
  return { projects: projects.length, certificates: certificates.length, files: done.size, warnings };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const note = (level, m) => console.log(process.env.GITHUB_ACTIONS ? `::${level}::${m}` : `${level}: ${m}`);
  try {
    const r = await build();
    r.warnings.forEach((w) => note('warning', w));
    console.log(`Built ${r.projects} projects, ${r.certificates} certificates, ${r.files} media files into dist/`);
  } catch (e) {
    (e.problems ?? [e.stack]).forEach((p) => note('error', p));
    process.exitCode = 1;
  }
}
