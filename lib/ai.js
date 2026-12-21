const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR } = require('./db');
const { buildMessages, buildPlanMessages, PLATFORM_LABELS } = require('./prompts');

const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

function getSettings() {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8'));
  } catch {
    saved = {};
  }
  return {
    baseUrl: saved.baseUrl || process.env.AI_BASE_URL || '',
    apiKey: saved.apiKey || process.env.AI_API_KEY || '',
    model: saved.model || process.env.AI_MODEL || '',
    temperature: typeof saved.temperature === 'number' ? saved.temperature : 0.8,
    imageBaseUrl: saved.imageBaseUrl || process.env.IMAGE_BASE_URL || '',
    imageApiKey: saved.imageApiKey || process.env.IMAGE_API_KEY || '',
    imageModel: saved.imageModel || process.env.IMAGE_MODEL || '',
    xConsumerKey: saved.xConsumerKey || process.env.X_CONSUMER_KEY || '',
    xConsumerSecret: saved.xConsumerSecret || process.env.X_CONSUMER_SECRET || '',
    xAccessToken: saved.xAccessToken || process.env.X_ACCESS_TOKEN || '',
    xAccessTokenSecret: saved.xAccessTokenSecret || process.env.X_ACCESS_TOKEN_SECRET || ''
  };
}

function saveSettings(patch) {
  const cur = getSettings();
  const next = { ...cur };
  if (typeof patch.baseUrl === 'string') next.baseUrl = patch.baseUrl.trim();
  if (typeof patch.model === 'string') next.model = patch.model.trim();
  if (typeof patch.temperature === 'number') next.temperature = Math.min(1.2, Math.max(0, patch.temperature));
  if (typeof patch.imageBaseUrl === 'string') next.imageBaseUrl = patch.imageBaseUrl.trim();
  if (typeof patch.imageModel === 'string') next.imageModel = patch.imageModel.trim();
  if (patch.clearKey) next.apiKey = '';
  else if (typeof patch.apiKey === 'string' && patch.apiKey.trim()) next.apiKey = patch.apiKey.trim();
  if (patch.clearImageKey) next.imageApiKey = '';
  else if (typeof patch.imageApiKey === 'string' && patch.imageApiKey.trim()) next.imageApiKey = patch.imageApiKey.trim();
  if (patch.clearXKeys) {
    next.xConsumerKey = '';
    next.xConsumerSecret = '';
    next.xAccessToken = '';
    next.xAccessTokenSecret = '';
  } else {
    if (typeof patch.xConsumerKey === 'string' && patch.xConsumerKey.trim()) next.xConsumerKey = patch.xConsumerKey.trim();
    if (typeof patch.xConsumerSecret === 'string' && patch.xConsumerSecret.trim()) next.xConsumerSecret = patch.xConsumerSecret.trim();
    if (typeof patch.xAccessToken === 'string' && patch.xAccessToken.trim()) next.xAccessToken = patch.xAccessToken.trim();
    if (typeof patch.xAccessTokenSecret === 'string' && patch.xAccessTokenSecret.trim()) next.xAccessTokenSecret = patch.xAccessTokenSecret.trim();
  }
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function publicSettings() {
  const s = getSettings();
  return {
    baseUrl: s.baseUrl,
    model: s.model,
    temperature: s.temperature,
    hasApiKey: !!s.apiKey,
    apiKeyMasked: s.apiKey ? s.apiKey.slice(0, 4) + '••••' + s.apiKey.slice(-4) : '',
    imageBaseUrl: s.imageBaseUrl,
    imageModel: s.imageModel,
    hasImageKey: !!s.imageApiKey,
    imageApiKeyMasked: s.imageApiKey ? s.imageApiKey.slice(0, 4) + '••••' + s.imageApiKey.slice(-4) : '',
    hasXKeys: !!(s.xConsumerKey && s.xConsumerSecret && s.xAccessToken && s.xAccessTokenSecret),
    xConsumerKeyHint: s.xConsumerKey ? s.xConsumerKey.slice(0, 4) + '••••' + s.xConsumerKey.slice(-4) : ''
  };
}

async function chat(messages, settings, { timeoutMs = 180000 } = {}) {
  const base = (settings.baseUrl || '').replace(/\/+$/, '');
  if (!base) throw new Error('还没有配置 AI 接口地址（Base URL），请到「设置」里填写。');
  if (!settings.apiKey) throw new Error('还没有配置 API Key，请到「设置」里填写。');
  if (!settings.model) throw new Error('还没有配置模型名称，请到「设置」里填写。');

  const url = /\/chat\/completions$/.test(base) ? base : `${base}/chat/completions`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey}`
      },
      body: JSON.stringify({
        model: settings.model,
        messages,
        temperature: settings.temperature,
        stream: false
      }),
      signal: controller.signal
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = text.slice(0, 400);
      try {
        const j = JSON.parse(text);
        msg = j.error?.message || j.message || msg;
      } catch {}
      throw new Error(`AI 接口返回错误（${res.status}）：${msg}`);
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('AI 接口返回的不是 JSON：' + text.slice(0, 200));
    }
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error('AI 接口没有返回内容：' + text.slice(0, 200));
    return content;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('AI 接口超时，请稍后重试。');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function extractJson(text) {
  let t = String(text || '').trim();
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(t);
  } catch {}
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(t.slice(start, end + 1));
    } catch {}
  }
  throw new Error('无法解析 AI 返回的 JSON：' + t.slice(0, 200));
}

function normalizePost(p, platform) {
  const imageText = p.image_text && typeof p.image_text === 'object' ? p.image_text : {};
  return {
    platform: platform,
    title: String(p.title || '').trim(),
    body: String(p.body || '').trim(),
    hashtags: Array.isArray(p.hashtags)
      ? p.hashtags.map((h) => String(h).replace(/^#+/, '').trim()).filter(Boolean)
      : String(p.hashtags || '')
          .split(/[,，\s]+/)
          .map((h) => h.replace(/^#+/, '').trim())
          .filter(Boolean),
    image_text: {
      title: String(imageText.title || p.title || '').slice(0, 30),
      points: Array.isArray(imageText.points) ? imageText.points.map(String).filter(Boolean) : []
    },
    image_idea: String(p.image_idea || '').trim(),
    reason: String(p.reason || '').trim()
  };
}

/* 没配置 API 时的离线模板草稿，保证功能可用 */
function templateGenerate({ brand, date, brief, items, platforms, countPerPlatform }) {
  const zh = brand.language !== 'en';
  const materialLine = items
    .map((it) => (it.title || '') + (it.content ? '：' + it.content.slice(0, 60) : ''))
    .filter(Boolean)
    .join('；');
  const core = (brief || '').trim() || materialLine || (zh ? '今天的日常与创业进展' : 'A day of work and travel');
  const firstLine = core.split(/\n|[。.!！?？]/)[0].trim().slice(0, 28) || (zh ? '今天的分享' : 'Today at TourEaster');
  const points = (core.match(/[^。\n；;]+/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length >= 2)
    .slice(0, 4)
    .map((s) => s.slice(0, 16));

  const posts = [];
  for (const platform of platforms) {
    for (let i = 0; i < countPerPlatform; i++) {
      const suffix = i > 0 ? `（角度 ${i + 1}）` : '';
      if (platform === 'xiaohongshu') {
        posts.push(
          normalizePost(
            {
              title: `${firstLine.slice(0, 16)}${suffix}`,
              body:
                `【模板草稿 · 未接入 AI】\n${core}\n\n` +
                `可以补充：\n· 具体的时间、动作和当时的感受\n· 这件事里最有用的一个方法或踩坑\n· 下一步准备怎么做\n\n` +
                `你最近有类似的经历吗？评论区聊聊～\n\n${brand.cta}`,
              hashtags: ['创业日常', '独立站', '女性创业', '自律生活', '外贸', '搞钱女孩'],
              image_text: { title: firstLine.slice(0, 14), points: points.length ? points : ['今天做了什么', '有什么收获'] },
              image_idea: '用今日真实照片做背景，叠加要点卡片',
              reason: '离线模板草稿，配置 AI 后可按品牌人设生成正式文案'
            },
            platform
          )
        );
      } else if (platform === 'instagram') {
        posts.push(
          normalizePost(
            {
              title: `TourEaster update${suffix}`,
              body:
                `[Template draft — AI not configured]\n${core}\n\n` +
                `Tell us what you need, and our team will help you plan the next step.\n\n${brand.cta}`,
              hashtags: ['TourEaster', 'TravelAndBusiness', 'ChinaSourcing', 'BusinessTravel', 'TravelTips', 'GlobalTrade'],
              image_text: { title: 'Travel meets business', points: points.length ? points : ['Trips planned', 'Trade support'] },
              image_idea: 'Destination photo with a clean branded overlay',
              reason: 'Offline template draft'
            },
            platform
          )
        );
      } else if (platform === 'x') {
        posts.push(
          normalizePost(
            {
              title: `TourEaster update${suffix}`,
              body:
                `[Template draft — AI not configured]\n${core}\n\n` +
                `Planning a trip or a sourcing visit? ${brand.cta}`,
              hashtags: ['Travel', 'Trade'],
              image_text: { title: 'TourEaster', points: points.length ? points.slice(0, 3) : ['Travel', 'Business'] },
              image_idea: 'Simple branded card',
              reason: 'Offline template draft'
            },
            platform
          )
        );
      } else if (platform === 'tiktok') {
        posts.push(
          normalizePost(
            {
              title: `TourEaster short video${suffix}`,
              body:
                `[Template draft — AI not configured]\n` +
                `[0-3s Hook] On-screen: "${firstLine.slice(0, 40)}"\n` +
                `[Scene 1] Establishing shot. [VO] ${core.slice(0, 120)}\n` +
                `[Scene 2] Detail shots of the experience / service. [Text] What we do\n` +
                `[CTA] ${brand.cta}`,
              hashtags: ['TourEaster', 'TravelTok', 'BusinessTravel', 'ChinaSourcing', 'TravelTips'],
              image_text: { title: 'TourEaster', points: points.length ? points.slice(0, 3) : ['Travel', 'Business'] },
              image_idea: 'Vertical cover with a real photo',
              reason: 'Offline template draft'
            },
            platform
          )
        );
      }
    }
  }
  return {
    plan_summary: zh
      ? '当前是离线模板草稿。到「设置」配置 AI 接口后，会根据品牌人设和今日简报生成完整规划与文案。'
      : 'Offline template draft. Configure an AI endpoint in Settings to generate real plans and copy.',
    best_times: {},
    posts,
    source: 'template'
  };
}

async function generateContent({ brand, date, brief, items, platforms, countPerPlatform }) {
  const settings = getSettings();
  if (!settings.apiKey || !settings.baseUrl || !settings.model) {
    return templateGenerate({ brand, date, brief, items, platforms, countPerPlatform });
  }
  const messages = buildMessages({ brand, date, brief, items, platforms, countPerPlatform });
  const text = await chat(messages, settings);
  const parsed = extractJson(text);
  const rawPosts = Array.isArray(parsed.posts) ? parsed.posts : [];
  const posts = [];
  for (const raw of rawPosts) {
    const platform = raw.platform && platforms.includes(raw.platform) ? raw.platform : platforms[0];
    if (!platform) continue;
    posts.push(normalizePost(raw, platform));
  }
  if (!posts.length) throw new Error('AI 返回的内容为空，请重试。');
  return {
    plan_summary: String(parsed.plan_summary || '').trim(),
    best_times: parsed.best_times && typeof parsed.best_times === 'object' ? parsed.best_times : {},
    posts,
    source: 'ai'
  };
}

/* ---------------- 周内容计划 ---------------- */

const DEFAULT_WEEKLY_FREQ = { xiaohongshu: 5, instagram: 3, x: 5, tiktok: 3 };

function getWeeklyFreq(brand) {
  const freq = {};
  for (const p of brand.platforms || []) {
    const raw = brand.weeklyFreq && typeof brand.weeklyFreq[p] === 'number' ? brand.weeklyFreq[p] : DEFAULT_WEEKLY_FREQ[p] ?? 3;
    freq[p] = Math.max(0, Math.min(7, Math.round(raw)));
  }
  return freq;
}

/* 把每个平台每周的条数均匀铺到周日-周六 7 天，生成排期槽位 */
function buildSlots(dates, freq) {
  const slots = [];
  for (const [platform, count] of Object.entries(freq)) {
    if (!count) continue;
    const used = new Set();
    for (let i = 0; i < count; i++) {
      let idx = Math.min(6, Math.floor((i * 7) / count + 0.0001));
      if (used.has(idx)) {
        let up = idx;
        while (up < 6 && used.has(up)) up++;
        if (used.has(up)) {
          let down = idx;
          while (down > 0 && used.has(down)) down--;
          idx = down;
        } else idx = up;
      }
      used.add(idx);
      slots.push({ date: dates[idx], dayIndex: idx, platform });
    }
  }
  slots.sort((a, b) => a.date.localeCompare(b.date) || a.platform.localeCompare(b.platform));
  return slots;
}

const PLAN_VARIANTS = {
  zh: [
    '这周踩的一个小坑和解决过程',
    '客户最常问的一个问题，一次讲清楚',
    '我的日常工作流：从早起到收工',
    '一个真实项目的进展复盘',
    '低成本把一件事做好的方法',
    '最近让我效率翻倍的一个习惯',
    '这周最值得记录的一个瞬间'
  ],
  en: [
    'A behind-the-scenes look at this week',
    'The question clients ask us most',
    'How we plan a trip or sourcing visit',
    'A real project update',
    '3 practical tips for your next trip',
    'A day in our work, start to finish',
    'One small habit that improved our work'
  ]
};

function templatePlan({ brand, slots, topics }) {
  const zh = brand.language !== 'en';
  const pillars = brand.pillars && brand.pillars.length
    ? brand.pillars
    : [{ name: zh ? '日常分享' : 'General', desc: zh ? '分享真实的工作与生活' : 'Real work and travel updates' }];
  const variants = PLAN_VARIANTS[zh ? 'zh' : 'en'];
  const usedTopicIds = new Set();
  let variantIdx = 0;
  return slots.map((slot, i) => {
    const pillar = pillars[i % pillars.length];
    const t = topics.find((x) => !usedTopicIds.has(x.id));
    if (t) {
      usedTopicIds.add(t.id);
      return {
        date: slot.date,
        platform: slot.platform,
        pillar: pillar.name,
        topic: String(t.title || t.content || '').slice(0, 60) || pillar.name,
        angle: String(t.content || pillar.desc || '').slice(0, 120),
        source: 'topic',
        topic_id: t.id
      };
    }
    const variant = variants[variantIdx++ % variants.length];
    return {
      date: slot.date,
      platform: slot.platform,
      pillar: pillar.name,
      topic: zh ? `${pillar.name}｜${variant}` : `${pillar.name}: ${variant}`,
      angle: zh
        ? `结合「${pillar.name}」栏目（${(pillar.desc || '').slice(0, 40)}），用一个具体场景和细节讲清楚，结尾自然引导互动。`
        : `Use the "${pillar.name}" pillar (${(pillar.desc || '').slice(0, 60)}). Lead with a concrete scene, keep it practical, and end with a soft CTA.`,
      source: 'template',
      topic_id: null
    };
  });
}

async function generatePlan({ brand, weekStart, dates, slots, topics }) {
  const templateItems = templatePlan({ brand, slots, topics });
  const settings = getSettings();
  if (!settings.apiKey || !settings.baseUrl || !settings.model) {
    return { items: templateItems, source: 'template' };
  }
  const messages = buildPlanMessages({ brand, weekStart, dates, slots, topics });
  const text = await chat(messages, settings);
  const parsed = extractJson(text);
  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
  const topicIds = new Set(topics.map((t) => t.id));
  const pillars = brand.pillars || [];

  const used = new Set();
  const items = slots.map((slot, i) => {
    const found = rawItems.find(
      (r) => !used.has(r) && String(r.date || '').slice(0, 10) === slot.date && r.platform === slot.platform
    );
    if (!found) return templateItems[i];
    used.add(found);
    const topic = String(found.topic || '').trim().slice(0, 80);
    const angle = String(found.angle || '').trim().slice(0, 200);
    if (!topic) return templateItems[i];
    let pillar = String(found.pillar || '').trim();
    if (pillars.length && !pillars.some((p) => p.name === pillar)) {
      pillar = pillars[i % pillars.length].name;
    }
    if (!pillar) pillar = pillars[i % pillars.length]?.name || '';
    let topicId = Number(found.topic_id) || null;
    let source = 'ai';
    if (topicId && topicIds.has(topicId)) source = 'topic';
    else topicId = null;
    return { date: slot.date, platform: slot.platform, pillar, topic, angle, source, topic_id: topicId };
  });
  return { items, source: 'ai' };
}

/* ---------------- 生图接口（独立于文字接口，OpenAI 兼容 images/generations） ---------------- */

async function generateImage({ prompt, size = '1024x1024' }) {
  const s = getSettings();
  const base = (s.imageBaseUrl || '').replace(/\/+$/, '');
  if (!base) throw new Error('还没有配置生图接口地址，请到「设置 → 生图接口」里填写。');
  if (!s.imageApiKey) throw new Error('还没有配置生图 API Key，请到「设置 → 生图接口」里填写。');
  if (!s.imageModel) throw new Error('还没有配置生图模型，请到「设置 → 生图接口」里填写。');
  const url = /\/images\/generations$/.test(base) ? base : `${base}/images/generations`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${s.imageApiKey}`
      },
      body: JSON.stringify({
        model: s.imageModel,
        prompt,
        size,
        n: 1,
        response_format: 'url'
      }),
      signal: controller.signal
    });
    const text = await res.text();
    if (!res.ok) {
      let msg = text.slice(0, 400);
      try {
        const j = JSON.parse(text);
        msg = j.error?.message || j.message || msg;
      } catch {}
      throw new Error(`生图接口返回错误（${res.status}）：${msg}`);
    }
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error('生图接口返回的不是 JSON：' + text.slice(0, 200));
    }
    const item = data.data?.[0] || data.images?.[0] || {};
    let imgUrl = item.url || (item.b64_json ? `data:image/png;base64,${item.b64_json}` : '');
    if (!imgUrl && typeof item === 'string') imgUrl = item;
    if (!imgUrl) throw new Error('生图接口没有返回图片：' + text.slice(0, 200));
    return { url: imgUrl };
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('生图接口超时，请稍后重试。');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

async function testConnection() {
  const settings = getSettings();
  const text = await chat(
    [
      { role: 'system', content: 'You are a helpful assistant.' },
      { role: 'user', content: 'Reply with exactly: OK' }
    ],
    settings,
    { timeoutMs: 30000 }
  );
  return text.trim().slice(0, 50);
}

module.exports = {
  getSettings,
  saveSettings,
  publicSettings,
  generateContent,
  generatePlan,
  generateImage,
  getWeeklyFreq,
  buildSlots,
  testConnection,
  PLATFORM_LABELS
};
