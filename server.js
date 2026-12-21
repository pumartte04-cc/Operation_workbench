const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { URL } = require('node:url');
const db = require('./lib/db');
const ai = require('./lib/ai');
const hot = require('./lib/hot');
const xapi = require('./lib/xapi');
const browser = require('./lib/browser');

const PORT = Number(process.env.PORT) || 5178;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const UPLOAD_DIR = db.UPLOAD_DIR;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon'
};

function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, limit = 30 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('请求内容过大'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function readJson(req) {
  const buf = await readBody(req);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString('utf8'));
  } catch {
    throw new Error('请求体不是合法的 JSON');
  }
}

function saveDataUrl(dataUrl) {
  const m = /^data:image\/(png|jpe?g|webp|gif);base64,([\s\S]+)$/i.exec(dataUrl || '');
  if (!m) return null;
  let ext = m[1].toLowerCase();
  if (ext === 'jpeg') ext = 'jpg';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(m[2], 'base64'));
  return '/uploads/' + name;
}

function saveBuffer(buf, contentType) {
  const map = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' };
  const ext = map[String(contentType || '').split(';')[0].trim().toLowerCase()] || 'png';
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buf);
  return '/uploads/' + name;
}
async function saveImageFromUrl(url) {
  if (String(url).startsWith('data:')) return saveDataUrl(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`下载生成的图片失败（${res.status}）`);
  const buf = Buffer.from(await res.arrayBuffer());
  return saveBuffer(buf, res.headers.get('content-type'));
}

/* ---------------- 日期工具（周计划从周日开始） ---------------- */

function parseDateStr(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}
function fmtDateStr(d) {
  return d.toISOString().slice(0, 10);
}
function addDaysStr(s, n) {
  const d = parseDateStr(s);
  d.setUTCDate(d.getUTCDate() + n);
  return fmtDateStr(d);
}
function weekStartOf(s) {
  const d = parseDateStr(s);
  d.setUTCDate(d.getUTCDate() - d.getUTCDay());
  return fmtDateStr(d);
}
function weekDatesOf(weekStart) {
  const s = weekStartOf(weekStart);
  return Array.from({ length: 7 }, (_, i) => addDaysStr(s, i));
}

/* 运行时获取公网 IP（不写入代码仓库），缓存 10 分钟 */
let publicIpCache = { ip: '', at: 0 };
async function getPublicIp(force = false) {
  const now = Date.now();
  if (!force && publicIpCache.ip && now - publicIpCache.at < 10 * 60 * 1000) return publicIpCache.ip;
  const providers = [
    { url: 'https://ip.3322.net', parse: (t) => String(t || '').trim() },
    { url: 'https://ipv4.icanhazip.com', parse: (t) => String(t || '').trim() },
    {
      url: 'https://api.ipify.org?format=json',
      parse: (t) => {
        try {
          return JSON.parse(t).ip || '';
        } catch {
          return '';
        }
      }
    },
    { url: 'https://ipapi.co/ip/', parse: (t) => String(t || '').trim() },
    { url: 'https://ifconfig.me/ip', parse: (t) => String(t || '').trim() }
  ];
  for (const p of providers) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(p.url, { signal: ctrl.signal, headers: { 'User-Agent': 'curl/8.0' } });
      if (!res.ok) continue;
      const ip = String(p.parse(await res.text()) || '').trim();
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip.split('.').every((n) => Number(n) <= 255)) {
        publicIpCache = { ip, at: now };
        return ip;
      }
    } catch {
    } finally {
      clearTimeout(timer);
    }
  }
  return publicIpCache.ip || '';
}

function composeXTweet(post) {
  const tags = (post.hashtags || [])
    .map((h) => '#' + String(h).replace(/^#+/, '').trim())
    .filter((h) => h !== '#')
    .join(' ');
  let body = String(post.body || '').trim();
  const max = 280;
  let text = [body, tags].filter(Boolean).join('\n\n');
  if (Array.from(text).length > max) {
    const tagLen = tags ? Array.from(tags).length + 2 : 0;
    const bodyMax = Math.max(40, max - tagLen - 1);
    body = Array.from(body).slice(0, bodyMax - 1).join('').trimEnd() + '…';
    text = [body, tags].filter(Boolean).join('\n\n');
    if (Array.from(text).length > max) text = Array.from(text).slice(0, max).join('');
  }
  return text;
}

function serveStatic(req, res, pathname) {
  let baseDir = PUBLIC_DIR;
  let rel = pathname;
  if (pathname.startsWith('/uploads/')) {
    baseDir = UPLOAD_DIR;
    rel = pathname.slice('/uploads'.length);
  }
  if (rel === '/' || rel === '') rel = '/index.html';
  const filePath = path.normalize(path.join(baseDir, decodeURIComponent(rel)));
  if (!filePath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      // SPA fallback for non-api, non-asset routes
      if (baseDir === PUBLIC_DIR && !path.extname(pathname)) {
        const idx = path.join(PUBLIC_DIR, 'index.html');
        fs.readFile(idx, (e2, data) => {
          if (e2) {
            res.writeHead(404);
            res.end('Not found');
          } else {
            res.writeHead(200, { 'Content-Type': MIME['.html'], 'Cache-Control': 'no-cache' });
            res.end(data);
          }
        });
      } else {
        res.writeHead(404);
        res.end('Not found');
      }
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' || ext === '.js' || ext === '.css' ? 'no-cache' : 'public, max-age=86400'
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

async function handleApi(req, res, url) {
  const { pathname } = url;
  const method = req.method;

  // ---- brands ----
  if (pathname === '/api/brands' && method === 'GET') {
    return sendJson(res, 200, { brands: db.getBrands() });
  }
  if (pathname === '/api/brands/generate' && method === 'POST') {
    const body = await readJson(req);
    const input = {
      name: String(body.name || '').trim(),
      handle: String(body.handle || '').trim(),
      website: String(body.website || '').trim(),
      language: body.language === 'en' ? 'en' : 'zh',
      platforms: Array.isArray(body.platforms) ? body.platforms.filter((p) => ai.PLATFORM_LABELS[p]) : [],
      business: String(body.business || '').trim().slice(0, 2000),
      audience: String(body.audience || '').trim().slice(0, 800),
      tone: String(body.tone || '').trim().slice(0, 800),
      goal: String(body.goal || '').trim().slice(0, 500)
    };
    if (!input.business) return sendJson(res, 400, { error: '请先描述一下你的业务或账号方向' });
    if (!input.platforms.length) return sendJson(res, 400, { error: '请至少选择一个发布平台' });
    try {
      const brand = await ai.generateBrand(input);
      return sendJson(res, 200, { brand });
    } catch (e) {
      return sendJson(res, 502, { error: e.message || '生成人设失败' });
    }
  }
  if (pathname === '/api/brands' && method === 'POST') {
    const body = await readJson(req);
    if (!String(body.name || '').trim()) return sendJson(res, 400, { error: '请填写账号名称' });
    const brand = db.createBrand({ ...body, name: String(body.name).trim() });
    return sendJson(res, 201, { brand });
  }
  let m = /^\/api\/brands\/([\w-]+)$/.exec(pathname);
  if (m && method === 'PUT') {
    const body = await readJson(req);
    const updated = db.saveBrand(m[1], body);
    if (!updated) return sendJson(res, 404, { error: '品牌不存在' });
    return sendJson(res, 200, { brand: updated });
  }
  if (m && method === 'DELETE') {
    if (db.getBrands().length <= 1) return sendJson(res, 400, { error: '至少保留一个账号' });
    const ok = db.deleteBrand(m[1]);
    if (!ok) return sendJson(res, 404, { error: '品牌不存在' });
    return sendJson(res, 200, { ok: true });
  }

  // ---- items ----
  if (pathname === '/api/items' && method === 'GET') {
    const brand = url.searchParams.get('brand') || '';
    const type = url.searchParams.get('type') || '';
    const q = url.searchParams.get('q') || '';
    return sendJson(res, 200, { items: db.listItems({ brand, type, q }) });
  }
  if (pathname === '/api/items' && method === 'POST') {
    const body = await readJson(req);
    let image = body.image || '';
    if (image.startsWith('data:')) image = saveDataUrl(image) || '';
    let tags = body.tags;
    if (typeof tags === 'string') {
      tags = tags
        .split(/[,，、\s]+/)
        .map((t) => t.replace(/^#+/, '').trim())
        .filter(Boolean);
    }
    if (!Array.isArray(tags)) tags = [];
    const item = db.createItem({ ...body, image, tags });
    return sendJson(res, 201, { item });
  }
  m = /^\/api\/items\/(\d+)$/.exec(pathname);
  if (m && method === 'PUT') {
    const body = await readJson(req);
    if (typeof body.image === 'string' && body.image.startsWith('data:')) {
      body.image = saveDataUrl(body.image) || '';
    }
    if (typeof body.tags === 'string') {
      body.tags = body.tags
        .split(/[,，、\s]+/)
        .map((t) => t.replace(/^#+/, '').trim())
        .filter(Boolean);
    }
    const item = db.updateItem(Number(m[1]), body);
    if (!item) return sendJson(res, 404, { error: '素材不存在' });
    return sendJson(res, 200, { item });
  }
  if (m && method === 'DELETE') {
    db.deleteItem(Number(m[1]));
    return sendJson(res, 200, { ok: true });
  }

  // ---- posts ----
  if (pathname === '/api/posts' && method === 'GET') {
    const date = url.searchParams.get('date') || '';
    const brand = url.searchParams.get('brand') || '';
    const status = url.searchParams.get('status') || '';
    const platform = url.searchParams.get('platform') || '';
    return sendJson(res, 200, { posts: db.listPosts({ date, brand, status, platform }) });
  }
  if (pathname === '/api/posts' && method === 'POST') {
    const body = await readJson(req);
    if (!body.date || !body.brand || !body.platform) {
      return sendJson(res, 400, { error: '缺少 date / brand / platform' });
    }
    const post = db.createPost(body);
    return sendJson(res, 201, { post });
  }
  m = /^\/api\/posts\/(\d+)$/.exec(pathname);
  if (m && method === 'PUT') {
    const body = await readJson(req);
    if (typeof body.image === 'string' && body.image.startsWith('data:')) {
      body.image = saveDataUrl(body.image) || '';
    }
    const post = db.updatePost(Number(m[1]), body);
    if (!post) return sendJson(res, 404, { error: '内容不存在' });
    return sendJson(res, 200, { post });
  }
  if (m && method === 'DELETE') {
    db.deletePost(Number(m[1]));
    return sendJson(res, 200, { ok: true });
  }

  // ---- upload (用于画布导出的图片) ----
  if (pathname === '/api/upload' && method === 'POST') {
    const body = await readJson(req);
    const saved = saveDataUrl(body.dataUrl);
    if (!saved) return sendJson(res, 400, { error: '无效的图片数据' });
    return sendJson(res, 200, { url: saved });
  }

  // ---- generate ----
  if (pathname === '/api/generate' && method === 'POST') {
    const body = await readJson(req);
    const brand = db.getBrand(body.brandId);
    if (!brand) return sendJson(res, 400, { error: '请选择品牌' });
    const platforms = Array.isArray(body.platforms) ? body.platforms.filter((p) => ai.PLATFORM_LABELS[p]) : [];
    if (!platforms.length) return sendJson(res, 400, { error: '请至少选择一个平台' });
    const countPerPlatform = Math.min(3, Math.max(1, Number(body.countPerPlatform) || 1));
    const date = body.date || new Date().toISOString().slice(0, 10);
    const items = (Array.isArray(body.itemIds) ? body.itemIds : []).map((id) => db.getItem(id)).filter(Boolean);

    let result;
    try {
      result = await ai.generateContent({
        brand,
        date,
        brief: String(body.brief || ''),
        items,
        platforms,
        countPerPlatform
      });
    } catch (e) {
      return sendJson(res, 502, { error: e.message || '生成失败' });
    }

    const created = [];
    for (const p of result.posts) {
      const post = db.createPost({
        date,
        brand: brand.id,
        platform: p.platform,
        title: p.title,
        body: p.body,
        hashtags: p.hashtags,
        image_text: p.image_text,
        image_idea: p.image_idea,
        reason: p.reason,
        status: 'draft',
        source: result.source,
        plan_summary: result.plan_summary
      });
      created.push(post);
    }
    // 标记选中的素材为已使用
    for (const it of items) db.updateItem(it.id, { used: true });

    return sendJson(res, 200, {
      plan_summary: result.plan_summary,
      best_times: result.best_times || {},
      source: result.source,
      posts: created
    });
  }

  // ---- network（局域网 / 公网手机访问地址） ----
  if (pathname === '/api/network' && method === 'GET') {
    const urls = [];
    const ifaces = os.networkInterfaces();
    for (const list of Object.values(ifaces)) {
      for (const ni of list || []) {
        if (ni.family === 'IPv4' && !ni.internal) urls.push(`http://${ni.address}:${PORT}`);
      }
    }
    // 优先常见家庭/办公网段
    urls.sort((a, b) => {
      const score = (u) => (/\/\/192\.168\./.test(u) ? 0 : /\/\/10\./.test(u) ? 1 : /\/\/172\.(1[6-9]|2\d|3[01])\./.test(u) ? 2 : 3);
      return score(a) - score(b);
    });
    let publicIp = '';
    try {
      publicIp = await getPublicIp(url.searchParams.get('refresh') === '1');
    } catch {}
    return sendJson(res, 200, {
      port: PORT,
      urls,
      publicIp,
      publicUrls: publicIp ? [`http://${publicIp}:${PORT}`] : []
    });
  }

  // ---- plan（内容计划，周日-周六） ----
  if (pathname === '/api/plan' && method === 'GET') {
    const brand = url.searchParams.get('brand') || '';
    const date = url.searchParams.get('date') || '';
    const weekStartRaw = url.searchParams.get('weekStart') || '';
    const from = url.searchParams.get('from') || '';
    const to = url.searchParams.get('to') || '';
    if (from || to) {
      return sendJson(res, 200, { from, to, plans: db.listPlans({ brand, from, to }) });
    }
    if (date) {
      return sendJson(res, 200, { plans: db.listPlans({ date, brand }), date });
    }
    const weekStart = weekStartOf(weekStartRaw || new Date().toISOString().slice(0, 10));
    return sendJson(res, 200, { weekStart, dates: weekDatesOf(weekStart), plans: db.listPlans({ weekStart, brand }) });
  }
  if (pathname === '/api/plan' && method === 'POST') {
    const body = await readJson(req);
    if (!body.date || !body.brand || !body.platform) return sendJson(res, 400, { error: '缺少日期、品牌或平台' });
    const plan = db.createPlan({
      week_start: weekStartOf(body.date),
      date: body.date,
      brand: body.brand,
      platform: body.platform,
      pillar: body.pillar || '',
      topic: body.topic || '',
      angle: body.angle || '',
      source: 'manual'
    });
    return sendJson(res, 201, { plan });
  }
  if (pathname === '/api/plan/generate' && method === 'POST') {
    const body = await readJson(req);
    const brand = db.getBrand(body.brandId);
    if (!brand) return sendJson(res, 400, { error: '请选择账号' });
    const startWeek = weekStartOf(body.weekStart || new Date().toISOString().slice(0, 10));
    const weeks = Math.min(12, Math.max(1, Math.round(Number(body.weeks) || 1)));
    const freq = ai.getWeeklyFreq(brand);
    const topicsPool = db
      .listItems({ brand: brand.id, type: 'topic' })
      .filter((it) => !it.used);
    const usedTopicIds = new Set();
    const generated = [];
    let source = 'ai';
    for (let i = 0; i < weeks; i++) {
      const ws = addDaysStr(startWeek, i * 7);
      const dates = weekDatesOf(ws);
      const slots = ai.buildSlots(dates, freq);
      if (!slots.length) {
        return sendJson(res, 400, { error: '这个账号每周条数都是 0，请先把至少一个平台的每周条数设为 1 以上' });
      }
      const topics = topicsPool.filter((it) => !usedTopicIds.has(it.id)).slice(0, 30);
      let result;
      try {
        result = await ai.generatePlan({ brand, weekStart: ws, dates, slots, topics });
      } catch (e) {
        return sendJson(res, 502, { error: e.message || '生成计划失败' });
      }
      if (result.source === 'template') source = 'template';
      for (const it of result.items) {
        if (it.source === 'topic' && it.topic_id) usedTopicIds.add(it.topic_id);
      }
      generated.push({ weekStart: ws, dates, result });
    }
    for (const g of generated) {
      db.replacePlanWeek(g.weekStart, brand.id, g.result.items);
      for (const it of g.result.items) {
        if (it.source === 'topic' && it.topic_id) db.updateItem(it.topic_id, { used: true });
      }
    }
    const last = generated[generated.length - 1];
    const to = addDaysStr(last.weekStart, 6);
    const plans = db.listPlans({ from: startWeek, to, brand: brand.id });
    return sendJson(res, 200, {
      weekStart: startWeek,
      weeks,
      dates: last.dates,
      from: startWeek,
      to,
      source,
      plans
    });
  }
  m = /^\/api\/plan\/(\d+)$/.exec(pathname);
  if (m && method === 'PUT') {
    const body = await readJson(req);
    const patch = { ...body };
    delete patch.id;
    if (patch.date) patch.week_start = weekStartOf(patch.date);
    const plan = db.updatePlan(Number(m[1]), patch);
    if (!plan) return sendJson(res, 404, { error: '计划不存在' });
    return sendJson(res, 200, { plan });
  }
  if (m && method === 'DELETE') {
    db.deletePlan(Number(m[1]));
    return sendJson(res, 200, { ok: true });
  }

  // ---- image generate（AI 生成配图背景，独立生图接口） ----
  if (pathname === '/api/image/generate' && method === 'POST') {
    const body = await readJson(req);
    const prompt = String(body.prompt || '').trim();
    if (!prompt) return sendJson(res, 400, { error: '请填写画面描述' });
    const size = String(body.size || '1024x1024');
    try {
      const out = await ai.generateImage({ prompt, size });
      const saved = await saveImageFromUrl(out.url);
      return sendJson(res, 200, { url: saved });
    } catch (e) {
      return sendJson(res, 502, { error: e.message || '生成图片失败' });
    }
  }

  // ---- leads（线索登记） ----
  if (pathname === '/api/leads' && method === 'GET') {
    const status = url.searchParams.get('status') || '';
    const q = url.searchParams.get('q') || '';
    const platform = url.searchParams.get('platform') || '';
    return sendJson(res, 200, { leads: db.listLeads({ status, q, platform }) });
  }
  if (pathname === '/api/leads' && method === 'POST') {
    const body = await readJson(req);
    if (!String(body.name || '').trim() && !String(body.contact || '').trim() && !String(body.need || '').trim()) {
      return sendJson(res, 400, { error: '至少填写称呼、联系方式或需求中的一项' });
    }
    const lead = db.createLead(body);
    return sendJson(res, 201, { lead });
  }
  m = /^\/api\/leads\/(\d+)$/.exec(pathname);
  if (m && method === 'PUT') {
    const body = await readJson(req);
    const lead = db.updateLead(Number(m[1]), body);
    if (!lead) return sendJson(res, 404, { error: '线索不存在' });
    return sendJson(res, 200, { lead });
  }
  if (m && method === 'DELETE') {
    db.deleteLead(Number(m[1]));
    return sendJson(res, 200, { ok: true });
  }

  // ---- publish（自动发布：半自动 / 全自动） ----
  if (pathname === '/api/publish' && method === 'POST') {
    const body = await readJson(req);
    const post = db.getPost(Number(body.postId));
    if (!post) return sendJson(res, 404, { error: '内容不存在' });
    const mode = body.mode === 'auto' ? 'auto' : 'semi';
    if (mode === 'semi') {
      const updated = db.updatePost(post.id, { status: 'published' });
      const log = db.addPublishLog({ post_id: post.id, platform: post.platform, mode: 'semi', status: 'success', message: '手动发布完成' });
      return sendJson(res, 200, { ok: true, post: updated, log, message: '已标记为已发布' });
    }
    try {
      let result;
      if (post.platform === 'x') {
        const text = composeXTweet(post);
        const imgPath = browser.resolvePostImage(post);
        const r = await xapi.publishTweet({ text, imagePath: imgPath });
        result = { ok: true, url: r.url, message: `已通过 X API 发布成功${r.id ? '（推文 ID：' + r.id + '）' : ''}` };
      } else {
        result = await browser.publishToBrowser(post);
      }
      if (result.ok) {
        const updated = db.updatePost(post.id, { status: 'published' });
        const log = db.addPublishLog({
          post_id: post.id,
          platform: post.platform,
          mode: 'auto',
          status: 'success',
          url: result.url || '',
          message: result.message || ''
        });
        return sendJson(res, 200, {
          ok: true,
          post: updated,
          log,
          message: result.message,
          url: result.url || '',
          steps: result.steps || []
        });
      }
      const log = db.addPublishLog({
        post_id: post.id,
        platform: post.platform,
        mode: 'auto',
        status: result.needsLogin ? 'manual' : 'failed',
        message: result.message || '自动发布未完成'
      });
      return sendJson(res, 200, {
        ok: false,
        needsLogin: !!result.needsLogin,
        message: result.message || '自动发布未完成',
        steps: result.steps || [],
        log
      });
    } catch (e) {
      const log = db.addPublishLog({
        post_id: post.id,
        platform: post.platform,
        mode: 'auto',
        status: 'failed',
        message: e.message || '发布失败'
      });
      return sendJson(res, 200, { ok: false, message: e.message || '发布失败', log });
    }
  }
  if (pathname === '/api/publish/x-test' && method === 'POST') {
    try {
      const user = await xapi.verifyCredentials();
      return sendJson(res, 200, { ok: true, user });
    } catch (e) {
      return sendJson(res, 200, { ok: false, error: e.message });
    }
  }

  // ---- hot（热点抓取，每 30 分钟自动刷新） ----
  if (pathname === '/api/hot' && method === 'GET') {
    const data = await hot.getHot();
    return sendJson(res, 200, {
      fetchedAt: data.fetchedAt,
      nextRefreshAt: data.nextRefreshAt,
      refreshing: !!data.refreshing,
      topics: data.topics || [],
      sources: data.sources || [],
      categories: hot.CATEGORIES,
      intervalMinutes: Math.round(hot.REFRESH_MS / 60000)
    });
  }
  if (pathname === '/api/hot/refresh' && method === 'POST') {
    try {
      const data = await hot.refreshHot();
      return sendJson(res, 200, {
        ok: !!data.ok,
        error: data.ok ? '' : '热点来源暂时无法访问，已保留上次抓取的内容',
        fetchedAt: data.fetchedAt,
        nextRefreshAt: data.nextRefreshAt,
        topics: data.topics || [],
        sources: data.sources || [],
        categories: hot.CATEGORIES,
        intervalMinutes: Math.round(hot.REFRESH_MS / 60000)
      });
    } catch (e) {
      return sendJson(res, 502, { error: e.message || '刷新热点失败' });
    }
  }

  // ---- settings ----
  if (pathname === '/api/settings' && method === 'GET') {
    return sendJson(res, 200, { settings: ai.publicSettings() });
  }
  if (pathname === '/api/settings' && method === 'PUT') {
    const body = await readJson(req);
    ai.saveSettings(body);
    return sendJson(res, 200, { settings: ai.publicSettings() });
  }
  if (pathname === '/api/settings/test' && method === 'POST') {
    try {
      const reply = await ai.testConnection();
      return sendJson(res, 200, { ok: true, reply });
    } catch (e) {
      return sendJson(res, 200, { ok: false, error: e.message });
    }
  }

  return sendJson(res, 404, { error: '接口不存在' });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else if (req.method === 'GET' || req.method === 'HEAD') {
      serveStatic(req, res, url.pathname);
    } else {
      res.writeHead(405);
      res.end('Method not allowed');
    }
  } catch (e) {
    console.error(e);
    if (!res.headersSent) sendJson(res, 500, { error: e.message || '服务器错误' });
    else res.end();
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const lan = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) {
      if (ni.family === 'IPv4' && !ni.internal) lan.push(`http://${ni.address}:${PORT}`);
    }
  }
  console.log(`\n  Sunhwa 运营工作台已启动： http://localhost:${PORT}`);
  if (lan.length) console.log(`  手机访问（同一 Wi-Fi）： ${lan.join('  ')}`);
  console.log('');
  hot.startHotScheduler();
});
