// The content contract. Every field listed here always reaches the UI,
// filled with a safe empty value when the content file leaves it out.
const text = '', list = [], no = false;

export const profile = {
  name: text, fullName: text, role: text, tagline: text, intro: text, about: text, now: text,
  heroImage: text, aboutImage: text, email: text, github: text, linkedin: text,
  cv: text, sampleNote: text, skills: list, timeline: list,
};
export const project = {
  title: text, category: text, year: text, summary: text, featured: no, order: null,
  cover: text, gallery: list, problem: text, built: text, role: text, challenge: text,
  result: text, parts: list, code: text, video: text,
};
export const certificate = {
  title: text, issuer: text, date: text, type: text, file: text, link: text,
};

export const isWebLink = (v) => /^https?:\/\/[^\s]+$/i.test(v);

export function shape(raw, schema, where) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error(`${where}: expected one entry with named fields`);
  const out = {};
  for (const [key, empty] of Object.entries(schema)) {
    const v = raw[key];
    if (v === undefined || v === null || v === '') out[key] = Array.isArray(empty) ? [] : empty;
    else if (Array.isArray(empty)) {
      if (!Array.isArray(v)) throw new Error(`${where}: "${key}" must be a list`);
      out[key] = v.filter((x) => x !== null && x !== '');
    } else if (typeof empty === 'boolean') out[key] = v === true;
    else if (empty === null) out[key] = Number.isFinite(Number(v)) ? Number(v) : null;
    else if (typeof v === 'object') throw new Error(`${where}: "${key}" must be text`);
    else out[key] = String(v).trim();
  }
  return out;
}

const required = (item, key, where) => { if (!item[key]) throw new Error(`${where}: "${key}" is required`); };
const links = (item, keys, where) => {
  for (const k of keys) if (item[k] && !isWebLink(item[k])) throw new Error(`${where}: "${k}" must be a full link starting with https://`);
};

export function readProfile(raw) {
  const p = shape(raw, profile, 'profile');
  required(p, 'name', 'profile');
  p.fullName ||= p.name;
  links(p, ['github', 'linkedin'], 'profile');
  p.skills = p.skills.map((s) => ({ group: String(s.group ?? ''), items: (s.items ?? []).filter(Boolean).map(String) }));
  p.timeline = p.timeline.map((t) => ({ year: String(t.year ?? ''), title: String(t.title ?? ''), detail: String(t.detail ?? '') }));
  return p;
}
export function readProject(raw, id) {
  const where = `projects/${id}`, p = shape(raw, project, where);
  required(p, 'title', where);
  links(p, ['code', 'video'], where);
  p.parts = p.parts.map(String);
  return { id, ...p };
}
export function readCertificate(raw, id) {
  const where = `certificates/${id}`, c = shape(raw, certificate, where);
  required(c, 'title', where);
  links(c, ['link'], where);
  return { id, ...c };
}

// Numbered projects first, then the newest.
export const byOrder = (a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || b.year.localeCompare(a.year) || a.title.localeCompare(b.title);
export const byDate = (a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title);
