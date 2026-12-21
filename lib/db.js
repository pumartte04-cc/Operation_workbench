const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'operation.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS brands (
    id TEXT PRIMARY KEY,
    data TEXT NOT NULL,
    updated_at TEXT
  );
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL DEFAULT 'idea',
    brand TEXT NOT NULL DEFAULT 'all',
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    tags TEXT NOT NULL DEFAULT '[]',
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    brand TEXT NOT NULL,
    platform TEXT NOT NULL,
    title TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL DEFAULT '',
    hashtags TEXT NOT NULL DEFAULT '[]',
    image_text TEXT NOT NULL DEFAULT '{}',
    image_idea TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    reason TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'draft',
    source TEXT NOT NULL DEFAULT 'ai',
    plan_summary TEXT NOT NULL DEFAULT '',
    metrics TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    week_start TEXT NOT NULL,
    date TEXT NOT NULL,
    brand TEXT NOT NULL,
    platform TEXT NOT NULL,
    pillar TEXT NOT NULL DEFAULT '',
    topic TEXT NOT NULL DEFAULT '',
    angle TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'manual',
    topic_id INTEGER,
    status TEXT NOT NULL DEFAULT 'planned',
    post_id INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '',
    contact TEXT NOT NULL DEFAULT '',
    source_platform TEXT NOT NULL DEFAULT '',
    source_post_id INTEGER,
    source_content TEXT NOT NULL DEFAULT '',
    need TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    note TEXT NOT NULL DEFAULT '',
    next_followup TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS publish_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id INTEGER NOT NULL,
    platform TEXT NOT NULL DEFAULT '',
    mode TEXT NOT NULL DEFAULT 'semi',
    status TEXT NOT NULL DEFAULT 'success',
    url TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );
`);

const now = () => new Date().toISOString();

/* ---------------- brands ---------------- */

function getBrands() {
  return db.prepare('SELECT data FROM brands').all().map((r) => JSON.parse(r.data));
}
function getBrand(id) {
  const row = db.prepare('SELECT data FROM brands WHERE id = ?').get(id);
  return row ? JSON.parse(row.data) : null;
}
function saveBrand(id, patch) {
  const cur = getBrand(id);
  if (!cur) return null;
  const next = { ...cur, ...patch, id };
  db.prepare('UPDATE brands SET data = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(next), now(), id);
  return next;
}
function createBrand(data) {
  let id = String(data.id || '').trim();
  if (!id) id = `brand-${Date.now().toString(36)}`;
  while (getBrand(id)) id = `${id}-${Math.random().toString(36).slice(2, 5)}`;
  const isEn = data.language === 'en';
  const defaultColors = isEn
    ? { bg: '#F2F6FA', ink: '#17263A', accent: '#2F6FA8', soft: '#D7E5F2' }
    : { bg: '#F6F4F9', ink: '#2A2238', accent: '#7C5CBF', soft: '#E6DDF5' };
  const brand = {
    handle: '',
    website: '',
    persona: '',
    audience: '',
    tone: '',
    dos: [],
    donts: [],
    pillars: [],
    cta: '',
    sample: '',
    weeklyFreq: {},
    ...data,
    id,
    name: data.name || '新账号',
    language: isEn ? 'en' : 'zh',
    platforms: Array.isArray(data.platforms) && data.platforms.length ? data.platforms : ['xiaohongshu'],
    colors: data.colors || defaultColors
  };
  db.prepare('INSERT INTO brands (id, data, updated_at) VALUES (?, ?, ?)').run(id, JSON.stringify(brand), now());
  return brand;
}
function deleteBrand(id) {
  const res = db.prepare('DELETE FROM brands WHERE id = ?').run(id);
  return Number(res.changes) > 0;
}

/* ---------------- items ---------------- */

function rowToItem(r) {
  if (!r) return null;
  return { ...r, tags: JSON.parse(r.tags || '[]'), used: !!r.used };
}
function listItems({ brand, type, q } = {}) {
  let sql = 'SELECT * FROM items WHERE 1=1';
  const args = [];
  if (brand && brand !== 'all-filter') {
    sql += " AND (brand = ? OR brand = 'all')";
    args.push(brand);
  }
  if (type) {
    sql += ' AND type = ?';
    args.push(type);
  }
  if (q) {
    sql += ' AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)';
    const like = `%${q}%`;
    args.push(like, like, like);
  }
  sql += ' ORDER BY created_at DESC, id DESC';
  return db.prepare(sql).all(...args).map(rowToItem);
}
function getItem(id) {
  return rowToItem(db.prepare('SELECT * FROM items WHERE id = ?').get(id));
}
function createItem(it) {
  const res = db
    .prepare(
      'INSERT INTO items (type, brand, title, content, url, image, tags, used, created_at) VALUES (?,?,?,?,?,?,?,?,?)'
    )
    .run(
      it.type || 'idea',
      it.brand || 'all',
      it.title || '',
      it.content || '',
      it.url || '',
      it.image || '',
      JSON.stringify(it.tags || []),
      it.used ? 1 : 0,
      now()
    );
  return getItem(Number(res.lastInsertRowid));
}
function updateItem(id, patch) {
  const cur = getItem(id);
  if (!cur) return null;
  const next = { ...cur, ...patch };
  db.prepare('UPDATE items SET type=?, brand=?, title=?, content=?, url=?, image=?, tags=?, used=? WHERE id=?').run(
    next.type,
    next.brand,
    next.title,
    next.content,
    next.url,
    next.image,
    JSON.stringify(next.tags || []),
    next.used ? 1 : 0,
    id
  );
  return getItem(id);
}
function deleteItem(id) {
  db.prepare('DELETE FROM items WHERE id = ?').run(id);
}

/* ---------------- posts ---------------- */

function rowToPost(r) {
  if (!r) return null;
  return {
    ...r,
    hashtags: JSON.parse(r.hashtags || '[]'),
    image_text: JSON.parse(r.image_text || '{}'),
    metrics: JSON.parse(r.metrics || '{}')
  };
}
function listPosts({ date, brand, status, platform } = {}) {
  let sql = 'SELECT * FROM posts WHERE 1=1';
  const args = [];
  if (date) {
    sql += ' AND date = ?';
    args.push(date);
  }
  if (brand) {
    sql += ' AND brand = ?';
    args.push(brand);
  }
  if (status) {
    sql += ' AND status = ?';
    args.push(status);
  }
  if (platform) {
    sql += ' AND platform = ?';
    args.push(platform);
  }
  sql += ' ORDER BY date DESC, id ASC';
  return db.prepare(sql).all(...args).map(rowToPost);
}
function getPost(id) {
  return rowToPost(db.prepare('SELECT * FROM posts WHERE id = ?').get(id));
}
function createPost(p) {
  const t = now();
  const res = db
    .prepare(
      `INSERT INTO posts (date, brand, platform, title, body, hashtags, image_text, image_idea, image, reason, status, source, plan_summary, metrics, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(
      p.date,
      p.brand,
      p.platform,
      p.title || '',
      p.body || '',
      JSON.stringify(p.hashtags || []),
      JSON.stringify(p.image_text || {}),
      p.image_idea || '',
      p.image || '',
      p.reason || '',
      p.status || 'draft',
      p.source || 'ai',
      p.plan_summary || '',
      JSON.stringify(p.metrics || {}),
      t,
      t
    );
  return getPost(Number(res.lastInsertRowid));
}
function updatePost(id, patch) {
  const cur = getPost(id);
  if (!cur) return null;
  const next = { ...cur, ...patch };
  db.prepare(
    `UPDATE posts SET date=?, brand=?, platform=?, title=?, body=?, hashtags=?, image_text=?, image_idea=?, image=?, reason=?, status=?, plan_summary=?, metrics=?, updated_at=? WHERE id=?`
  ).run(
    next.date,
    next.brand,
    next.platform,
    next.title,
    next.body,
    JSON.stringify(next.hashtags || []),
    JSON.stringify(next.image_text || {}),
    next.image_idea || '',
    next.image || '',
    next.reason || '',
    next.status || 'draft',
    next.plan_summary || '',
    JSON.stringify(next.metrics || {}),
    now(),
    id
  );
  return getPost(id);
}
function deletePost(id) {
  db.prepare('DELETE FROM posts WHERE id = ?').run(id);
}

/* ---------------- plans（周内容计划） ---------------- */

function getPlan(id) {
  return db.prepare('SELECT * FROM plans WHERE id = ?').get(id) || null;
}
function listPlans({ weekStart, brand, date, from, to } = {}) {
  let sql = 'SELECT * FROM plans WHERE 1=1';
  const args = [];
  if (weekStart) {
    sql += ' AND week_start = ?';
    args.push(weekStart);
  }
  if (brand) {
    sql += ' AND brand = ?';
    args.push(brand);
  }
  if (date) {
    sql += ' AND date = ?';
    args.push(date);
  }
  if (from) {
    sql += ' AND date >= ?';
    args.push(from);
  }
  if (to) {
    sql += ' AND date <= ?';
    args.push(to);
  }
  sql += ' ORDER BY date ASC, id ASC';
  return db.prepare(sql).all(...args);
}
function createPlan(p) {
  const t = now();
  const res = db
    .prepare(
      `INSERT INTO plans (week_start, date, brand, platform, pillar, topic, angle, source, topic_id, status, post_id, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(
      p.week_start,
      p.date,
      p.brand,
      p.platform,
      p.pillar || '',
      p.topic || '',
      p.angle || '',
      p.source || 'manual',
      p.topic_id || null,
      p.status || 'planned',
      p.post_id || null,
      t,
      t
    );
  return getPlan(Number(res.lastInsertRowid));
}
function updatePlan(id, patch) {
  const cur = getPlan(id);
  if (!cur) return null;
  const next = { ...cur, ...patch };
  db.prepare(
    `UPDATE plans SET week_start=?, date=?, platform=?, pillar=?, topic=?, angle=?, source=?, topic_id=?, status=?, post_id=?, updated_at=? WHERE id=?`
  ).run(
    next.week_start,
    next.date,
    next.platform,
    next.pillar || '',
    next.topic || '',
    next.angle || '',
    next.source || 'manual',
    next.topic_id || null,
    next.status || 'planned',
    next.post_id || null,
    now(),
    id
  );
  return getPlan(id);
}
function deletePlan(id) {
  db.prepare('DELETE FROM plans WHERE id = ?').run(id);
}
function replacePlanWeek(weekStart, brand, items) {
  db.prepare('DELETE FROM plans WHERE week_start = ? AND brand = ?').run(weekStart, brand);
  for (const it of items) {
    createPlan({ ...it, week_start: weekStart, brand });
  }
}

/* ---------------- leads（线索登记） ---------------- */

function getLead(id) {
  return db.prepare('SELECT * FROM leads WHERE id = ?').get(id) || null;
}
function listLeads({ status, q, platform } = {}) {
  let sql = 'SELECT * FROM leads WHERE 1=1';
  const args = [];
  if (status) {
    sql += ' AND status = ?';
    args.push(status);
  }
  if (platform) {
    sql += ' AND source_platform = ?';
    args.push(platform);
  }
  if (q) {
    sql += ' AND (name LIKE ? OR contact LIKE ? OR need LIKE ? OR source_content LIKE ? OR note LIKE ?)';
    const like = `%${q}%`;
    args.push(like, like, like, like, like);
  }
  sql += ' ORDER BY created_at DESC, id DESC';
  return db.prepare(sql).all(...args);
}
function createLead(p) {
  const t = now();
  const res = db
    .prepare(
      `INSERT INTO leads (name, contact, source_platform, source_post_id, source_content, need, status, note, next_followup, created_at, updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`
    )
    .run(
      p.name || '',
      p.contact || '',
      p.source_platform || '',
      p.source_post_id || null,
      p.source_content || '',
      p.need || '',
      p.status || 'new',
      p.note || '',
      p.next_followup || '',
      t,
      t
    );
  return getLead(Number(res.lastInsertRowid));
}
function updateLead(id, patch) {
  const cur = getLead(id);
  if (!cur) return null;
  const next = { ...cur, ...patch };
  db.prepare(
    `UPDATE leads SET name=?, contact=?, source_platform=?, source_post_id=?, source_content=?, need=?, status=?, note=?, next_followup=?, updated_at=? WHERE id=?`
  ).run(
    next.name || '',
    next.contact || '',
    next.source_platform || '',
    next.source_post_id || null,
    next.source_content || '',
    next.need || '',
    next.status || 'new',
    next.note || '',
    next.next_followup || '',
    now(),
    id
  );
  return getLead(id);
}
function deleteLead(id) {
  db.prepare('DELETE FROM leads WHERE id = ?').run(id);
}

/* ---------------- publish_logs（发布记录） ---------------- */

function addPublishLog(p) {
  const res = db
    .prepare('INSERT INTO publish_logs (post_id, platform, mode, status, url, message, created_at) VALUES (?,?,?,?,?,?,?)')
    .run(p.post_id || 0, p.platform || '', p.mode || 'semi', p.status || 'success', p.url || '', p.message || '', now());
  return db.prepare('SELECT * FROM publish_logs WHERE id = ?').get(Number(res.lastInsertRowid)) || null;
}
function listPublishLogs({ postId } = {}) {
  if (postId) {
    return db.prepare('SELECT * FROM publish_logs WHERE post_id = ? ORDER BY created_at DESC, id DESC').all(postId);
  }
  return db.prepare('SELECT * FROM publish_logs ORDER BY created_at DESC, id DESC LIMIT 200').all();
}

module.exports = {
  db,
  DATA_DIR,
  UPLOAD_DIR,
  getBrands,
  getBrand,
  saveBrand,
  createBrand,
  deleteBrand,
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  listPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getPlan,
  listPlans,
  createPlan,
  updatePlan,
  deletePlan,
  replacePlanWeek,
  getLead,
  listLeads,
  createLead,
  updateLead,
  deleteLead,
  addPublishLog,
  listPublishLogs
};
