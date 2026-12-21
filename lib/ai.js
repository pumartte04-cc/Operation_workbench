const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR } = require('./db');
const { buildMessages, buildPlanMessages, buildBrandMessages, PLATFORM_LABELS } = require('./prompts');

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

async function chatFull(messages, settings, { timeoutMs = 180000, maxTokens } = {}) {
  const base = (settings.baseUrl || '').replace(/\/+$/, '');
  if (!base) throw new Error('还没有配置 AI 接口地址（Base URL），请到「设置」里填写。');
  if (!settings.apiKey) throw new Error('还没有配置 API Key，请到「设置」里填写。');
  if (!settings.model) throw new Error('还没有配置模型名称，请到「设置」里填写。');

  const url = /\/chat\/completions$/.test(base) ? base : `${base}/chat/completions`;
  const payload = {
    model: settings.model,
    messages,
    temperature: settings.temperature,
    stream: false
  };
  const mt = maxTokens || settings.maxTokens || 4096;
  if (mt) payload.max_tokens = mt;

  const doFetch = async (body) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify(body),
        signal: controller.signal
      });
      const text = await res.text();
      return { res, text };
    } catch (e) {
      if (e.name === 'AbortError') throw new Error('AI 接口超时，请稍后重试。');
      throw e;
    } finally {
      clearTimeout(timer);
    }
  };

  let { res, text } = await doFetch(payload);
  // 少数新模型不接受 max_tokens 参数，自动去掉后重试一次
  if (!res.ok && payload.max_tokens && res.status === 400 && /max_tokens|max_completion_tokens/i.test(text)) {
    const retryPayload = { ...payload };
    delete retryPayload.max_tokens;
    ({ res, text } = await doFetch(retryPayload));
  }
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
  const choice = data.choices?.[0];
  const content = choice?.message?.content;
  if (!content) throw new Error('AI 接口没有返回内容：' + text.slice(0, 200));
  return { content, finishReason: choice?.finish_reason || '' };
}

async function chat(messages, settings, opts) {
  const r = await chatFull(messages, settings, opts);
  return r.content;
}

/* 清理 AI 返回的 JSON：去掉代码块、转义字符串里的裸换行/制表符、去掉尾随逗号 */
function sanitizeJsonText(raw) {
  let t = String(raw || '').trim();
  t = t.replace(/^﻿/, '');
  t = t.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  // 第一遍：字符串内部的控制字符转义
  let out = '';
  let inStr = false;
  let esc = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      if (esc) {
        out += ch;
        esc = false;
        continue;
      }
      if (ch === '\\') {
        out += ch;
        esc = true;
        continue;
      }
      if (ch === '"') {
        inStr = false;
        out += ch;
        continue;
      }
      if (ch === '\n') {
        out += '\\n';
        continue;
      }
      if (ch === '\r') {
        out += '\\r';
        continue;
      }
      if (ch === '\t') {
        out += '\\t';
        continue;
      }
      if (ch.charCodeAt(0) < 0x20) {
        out += '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0');
        continue;
      }
      out += ch;
    } else {
      if (ch === '"') inStr = true;
      out += ch;
    }
  }
  // 第二遍：去掉对象/数组结尾前的多余逗号（字符串外）
  let res = '';
  inStr = false;
  esc = false;
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    if (inStr) {
      res += ch;
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') {
      inStr = true;
      res += ch;
      continue;
    }
    if (ch === ',') {
      let j = i + 1;
      while (j < out.length && /\s/.test(out[j])) j++;
      if (out[j] === '}' || out[j] === ']') continue;
    }
    res += ch;
  }
  return res.trim();
}

/* 结构化修复：补齐/纠正不匹配的括号、截断的字符串，处理缺 } 或 ] 的情况 */
function repairJsonStructure(text) {
  const t = String(text || '').trim();
  if (!t) return '';
  let out = '';
  const stack = [];
  let inStr = false;
  let esc = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      out += ch;
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') {
      inStr = true;
      out += ch;
      continue;
    }
    if (ch === '{' || ch === '[') {
      stack.push(ch);
      out += ch;
      continue;
    }
    if (ch === '}' || ch === ']') {
      // 若栈顶括号与当前闭合符不匹配，先补上栈顶对应的闭合符
      while (
        stack.length &&
        ((ch === '}' && stack[stack.length - 1] === '[') || (ch === ']' && stack[stack.length - 1] === '{'))
      ) {
        const open = stack.pop();
        out = out.replace(/,\s*$/, '');
        out += open === '{' ? '}' : ']';
      }
      if (
        stack.length &&
        ((ch === '}' && stack[stack.length - 1] === '{') || (ch === ']' && stack[stack.length - 1] === '['))
      ) {
        stack.pop();
        out += ch;
      }
      // 多余的闭合符直接忽略
      continue;
    }
    out += ch;
  }
  if (inStr) {
    if (esc) out = out.slice(0, -1);
    out += '"';
  }
  while (stack.length) {
    const open = stack.pop();
    out = out.replace(/,\s*$/, '');
    if (/:\s*$/.test(out)) out += '""';
    out += open === '{' ? '}' : ']';
  }
  return out.replace(/,\s*$/, '');
}

function parseObjectLoose(text) {
  let cur = String(text || '').trim();
  if (!cur) return null;
  for (let k = 0; k < 5; k++) {
    try {
      const p = JSON.parse(cur);
      if (p && typeof p === 'object') return p;
    } catch {}
    const next = cur
      .replace(/,\s*"[^"]*"\s*:?\s*[^,{}[\]]*$/, '')
      .replace(/,\s*"[^"]*$/, '')
      .replace(/,\s*$/, '');
    if (next === cur || !next) break;
    cur = next;
  }
  return null;
}

/* 尝试把被截断的 JSON 闭合（补齐引号、括号）后解析 */
function closeTruncatedJson(text) {
  const t0 = String(text || '').trim();
  if (!t0) return null;
  let t = t0;
  // 若末尾处于字符串中，先闭合引号
  let inStr = false;
  let esc = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else if (ch === '"') {
      inStr = true;
    }
  }
  if (inStr) {
    if (esc) t = t.slice(0, -1);
    t += '"';
  }
  t = t.replace(/,\s*$/, '');
  if (/:\s*$/.test(t)) t += '""';

  const tryParse = (candidate) => {
    const opens = [];
    let s = false;
    let e = false;
    for (let i = 0; i < candidate.length; i++) {
      const ch = candidate[i];
      if (s) {
        if (e) e = false;
        else if (ch === '\\') e = true;
        else if (ch === '"') s = false;
        continue;
      }
      if (ch === '"') s = true;
      else if (ch === '{' || ch === '[') opens.push(ch);
      else if (ch === '}' || ch === ']') opens.pop();
    }
    const closers = opens
      .slice()
      .reverse()
      .map((c) => (c === '{' ? '}' : ']'))
      .join('');
    try {
      return JSON.parse(candidate + closers);
    } catch {
      return null;
    }
  };

  let cur = t;
  for (let k = 0; k < 4; k++) {
    const parsed = tryParse(cur);
    if (parsed && typeof parsed === 'object') return parsed;
    // 去掉末尾不完整的成员再试：如 , "title": "xxx 或 , "tit
    const next = cur.replace(/,\s*"[^"]*"\s*:?\s*[^,{}[\]]*$/, '').replace(/,\s*"[^"]*$/, '');
    if (next === cur || !next) break;
    cur = next;
  }
  return null;
}

/* 从被截断的文本里抢救完整的对象数组（如 posts / items） */
function salvageArrayObjects(text, key) {
  const results = [];
  const keyIdx = text.search(new RegExp(`"${key}"\\s*:\\s*\\[`));
  if (keyIdx < 0) return results;
  const arrStart = text.indexOf('[', keyIdx);
  let inStr = false;
  let esc = false;
  let depth = 0;
  let objStart = -1;
  for (let i = arrStart + 1; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') {
      inStr = true;
    } else if (ch === '{') {
      if (depth === 0) objStart = i;
      depth++;
    } else if (ch === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && objStart >= 0) {
          const chunk = text.slice(objStart, i + 1);
          try {
            results.push(JSON.parse(chunk));
          } catch {}
          objStart = -1;
        }
      }
    } else if (ch === ']' && depth === 0) {
      break;
    }
  }
  return results;
}

function salvageField(text, field) {
  const m = new RegExp(`"${field}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`).exec(text);
  if (!m) return '';
  try {
    return JSON.parse('"' + m[1] + '"');
  } catch {
    return m[1];
  }
}

function isUsableParsed(p, sourceText) {
  if (!p || typeof p !== 'object') return false;
  if (Array.isArray(p.posts) && p.posts.length) return true;
  if (Array.isArray(p.items) && p.items.length) return true;
  const hasExpectedArray = /"(posts|items)"\s*:/.test(String(sourceText || ''));
  return !!(p.plan_summary && !hasExpectedArray);
}

function extractJson(text) {
  const raw = String(text || '').trim();
  const cleaned = sanitizeJsonText(raw);
  // 1. 直接解析
  try {
    return JSON.parse(cleaned);
  } catch {}
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  // 2. 截取第一个 { 到最后一个 }（仅当截取结果包含可用内容时采用，避免截断时误取前面的小对象）
  if (start >= 0 && end > start) {
    try {
      const sliced = JSON.parse(cleaned.slice(start, end + 1));
      if (isUsableParsed(sliced, cleaned)) return sliced;
    } catch {}
  }
  // 3. 结构化修复（缺括号、括号错位、截断字符串等）后解析
  if (start >= 0) {
    const candidates = [];
    if (end > start) candidates.push(cleaned.slice(start, end + 1));
    candidates.push(cleaned.slice(start));
    for (const cand of candidates) {
      const repaired = repairJsonStructure(cand);
      const parsed = parseObjectLoose(repaired);
      if (isUsableParsed(parsed, cleaned)) return parsed;
      // 再尝试闭合截断的 JSON
      const closed = closeTruncatedJson(cand);
      if (isUsableParsed(closed, cleaned)) return closed;
    }
  }
  // 4. 抢救完整的 posts / items 对象
  const salvageSources = [cleaned];
  if (start >= 0) salvageSources.push(repairJsonStructure(cleaned.slice(start)));
  for (const src of salvageSources) {
    for (const key of ['posts', 'items']) {
      const arr = salvageArrayObjects(src, key);
      if (arr.length) {
        const obj = {};
        const ps = salvageField(src, 'plan_summary');
        if (ps) obj.plan_summary = ps;
        obj[key] = arr;
        return obj;
      }
    }
  }
  throw new Error('无法解析 AI 返回的 JSON（可能输出被截断或格式错误）：' + cleaned.slice(0, 160));
}

const HASHTAG_LIMITS = { xiaohongshu: 10, instagram: 15, x: 3, tiktok: 8 };

function normalizePost(p, platform) {
  const imageText = p.image_text && typeof p.image_text === 'object' ? p.image_text : {};
  const rawTags = Array.isArray(p.hashtags)
    ? p.hashtags.map((h) => String(h).replace(/^#+/, '').trim()).filter(Boolean)
    : String(p.hashtags || '')
        .split(/[,，\s]+/)
        .map((h) => h.replace(/^#+/, '').trim())
        .filter(Boolean);
  const seen = new Set();
  const hashtags = [];
  for (const t of rawTags) {
    const key = t.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    hashtags.push(t);
  }
  return {
    platform: platform,
    title: String(p.title || '').trim(),
    body: String(p.body || '').trim(),
    hashtags: hashtags.slice(0, HASHTAG_LIMITS[platform] || 10),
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
  const brandName =
    String(brand.handle || brand.name || '')
      .replace(/^@+/, '')
      .split(/[·|｜]/)
      .pop()
      .trim() || (zh ? '我的品牌' : 'Our Brand');
  const pillarTags = (brand.pillars || [])
    .map((p) => String(p.name || '').replace(/\s+/g, ''))
    .filter(Boolean)
    .slice(0, 4);
  const materialLine = items
    .map((it) => (it.title || '') + (it.content ? '：' + it.content.slice(0, 60) : ''))
    .filter(Boolean)
    .join('；');
  const core = (brief || '').trim() || materialLine || (zh ? '今天的日常与工作进展' : 'A day of work and updates');
  const firstLine = core.split(/\n|[。.!！?？]/)[0].trim().slice(0, 28) || (zh ? '今天的分享' : `Today at ${brandName}`);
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
              hashtags: [...new Set([...pillarTags, '日常分享', '成长记录', '干货分享', '生活方式', '工作日常'])].slice(0, 8),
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
              title: `${brandName} update${suffix}`,
              body:
                `[Template draft — AI not configured]\n${core}\n\n` +
                `Tell us what you need, and our team will help you plan the next step.\n\n${brand.cta}`,
              hashtags: ['DailyUpdate', 'BehindTheScenes', 'Business', 'GlobalTrade', 'Tips', 'Growth'],
              image_text: { title: brandName.slice(0, 22), points: points.length ? points : ['What we did', 'What we learned'] },
              image_idea: 'Real photo with a clean branded overlay',
              reason: 'Offline template draft'
            },
            platform
          )
        );
      } else if (platform === 'x') {
        posts.push(
          normalizePost(
            {
              title: `${brandName} update${suffix}`,
              body:
                `[Template draft — AI not configured]\n${core}\n\n` +
                `Want to know more? ${brand.cta}`,
              hashtags: ['Business', 'Growth'],
              image_text: { title: brandName.slice(0, 22), points: points.length ? points.slice(0, 3) : ['Update', 'Next step'] },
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
              title: `${brandName} short video${suffix}`,
              body:
                `[Template draft — AI not configured]\n` +
                `[0-3s Hook] On-screen: "${firstLine.slice(0, 40)}"\n` +
                `[Scene 1] Establishing shot. [VO] ${core.slice(0, 120)}\n` +
                `[Scene 2] Detail shots of the experience / service. [Text] What we do\n` +
                `[CTA] ${brand.cta}`,
              hashtags: ['DailyUpdate', 'BehindTheScenes', 'Business', 'Tips'],
              image_text: { title: brandName.slice(0, 22), points: points.length ? points.slice(0, 3) : ['Update', 'Next step'] },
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

function withJsonReminder(messages) {
  const copy = messages.map((m) => ({ ...m }));
  const lastUser = [...copy].reverse().find((m) => m.role === 'user');
  if (lastUser) {
    lastUser.content =
      String(lastUser.content || '') +
      '\n\n【重要】上一次输出不完整或不是合法 JSON。请重新输出完整、合法的 JSON（不要 markdown 代码块，字符串内换行用 \\n 转义，确保数组和对象完整闭合），正文适当精简。';
  }
  return copy;
}

async function generateContent({ brand, date, brief, items, platforms, countPerPlatform }) {
  const settings = getSettings();
  if (!settings.apiKey || !settings.baseUrl || !settings.model) {
    return templateGenerate({ brand, date, brief, items, platforms, countPerPlatform });
  }
  const baseMessages = buildMessages({ brand, date, brief, items, platforms, countPerPlatform });
  let lastErr;
  let fallback = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const messages = attempt === 0 ? baseMessages : withJsonReminder(baseMessages);
    try {
      const { content, finishReason } = await chatFull(messages, settings);
      let parsed;
      try {
        parsed = extractJson(content);
      } catch (e) {
        try {
          fs.writeFileSync(
            path.join(DATA_DIR, 'ai-last-error.json'),
            JSON.stringify(
              {
                at: new Date().toISOString(),
                attempt,
                finishReason,
                length: content.length,
                head: content.slice(0, 500),
                tail: content.slice(-500),
                error: e.message,
                content
              },
              null,
              2
            )
          );
        } catch {}
        lastErr =
          finishReason === 'length'
            ? new Error('AI 输出被截断（达到长度上限），请重试或减少每个平台的生成条数。')
            : e;
        continue;
      }
      const rawPosts = Array.isArray(parsed.posts) ? parsed.posts : [];
      const posts = [];
      for (const raw of rawPosts) {
        if (!raw || typeof raw !== 'object') continue;
        const platform = raw.platform && platforms.includes(raw.platform) ? raw.platform : platforms[0];
        if (!platform) continue;
        const np = normalizePost(raw, platform);
        if (!np.body) continue; // 跳过被截断成空正文的残缺条目
        posts.push(np);
      }
      if (posts.length) {
        const result = {
          plan_summary: String(parsed.plan_summary || '').trim(),
          best_times: parsed.best_times && typeof parsed.best_times === 'object' ? parsed.best_times : {},
          posts,
          source: 'ai'
        };
        // 输出被长度截断时，先用修复结果兜底，再重试一次争取完整内容
        if (finishReason === 'length') {
          if (!fallback) fallback = result;
          lastErr = new Error('AI 输出被截断（达到长度上限），请重试或减少每个平台的生成条数。');
          continue;
        }
        return result;
      }
      try {
        fs.writeFileSync(
          path.join(DATA_DIR, 'ai-last-error.json'),
          JSON.stringify(
            {
              at: new Date().toISOString(),
              attempt,
              finishReason,
              length: content.length,
              reason: 'no usable posts',
              head: content.slice(0, 500),
              tail: content.slice(-500),
              content
            },
            null,
            2
          )
        );
      } catch {}
      lastErr = new Error(
        finishReason === 'length'
          ? 'AI 输出被截断（达到长度上限），请重试或减少每个平台的生成条数。'
          : 'AI 返回的内容为空，请重试。'
      );
    } catch (e) {
      lastErr = e;
    }
  }
  if (fallback) return fallback;
  throw lastErr || new Error('生成失败，请重试。');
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
  const baseMessages = buildPlanMessages({ brand, weekStart, dates, slots, topics });
  const topicIds = new Set(topics.map((t) => t.id));
  const pillars = brand.pillars || [];
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    const messages = attempt === 0 ? baseMessages : withJsonReminder(baseMessages);
    try {
      const { content, finishReason } = await chatFull(messages, settings);
      let parsed;
      try {
        parsed = extractJson(content);
      } catch (e) {
        lastErr =
          finishReason === 'length'
            ? new Error('AI 输出被截断（达到长度上限），请重试或减少每周排期条数。')
            : e;
        continue;
      }
      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      if (!rawItems.length) {
        lastErr = new Error(
          finishReason === 'length'
            ? 'AI 输出被截断（达到长度上限），请重试或减少每周排期条数。'
            : 'AI 返回的计划为空，请重试。'
        );
        continue;
      }

      const used = new Set();
      const items = slots.map((slot, i) => {
        const found = rawItems.find(
          (r) => r && !used.has(r) && String(r.date || '').slice(0, 10) === slot.date && r.platform === slot.platform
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
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('生成周计划失败，请重试。');
}

/* ---------------- 根据用户描述生成品牌人设（不落库，由用户确认后再创建） ---------------- */

function normalizeBrandProfile(raw, input) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const language = input.language === 'en' ? 'en' : 'zh';
  const validPlatforms = (Array.isArray(input.platforms) ? input.platforms : []).filter((x) => PLATFORM_LABELS[x]);
  const platforms = validPlatforms.length ? validPlatforms : language === 'en' ? ['instagram'] : ['xiaohongshu'];
  const str = (v, max = 2000) => String(v == null ? '' : v).trim().slice(0, max);
  const list = (v, maxItems, maxLen = 120) =>
    (Array.isArray(v) ? v : String(v || '').split(/\n+/))
      .map((x) => String(x || '').trim())
      .filter(Boolean)
      .slice(0, maxItems)
      .map((x) => x.slice(0, maxLen));
  const pillars = (Array.isArray(p.pillars) ? p.pillars : [])
    .map((x) => {
      if (typeof x === 'string') {
        const i = x.search(/[：:]/);
        return i > 0 ? { name: x.slice(0, i).trim(), desc: x.slice(i + 1).trim() } : { name: x.trim(), desc: '' };
      }
      return { name: str(x && x.name, 40), desc: str(x && x.desc, 160) };
    })
    .filter((x) => x.name)
    .slice(0, 6);
  const hex = (v, fallback) => (/^#[0-9a-fA-F]{6}$/.test(String(v || '')) ? String(v) : fallback);
  const fallbackColors =
    language === 'en'
      ? { bg: '#F2F6FA', ink: '#17263A', accent: '#2F6FA8', soft: '#D7E5F2' }
      : { bg: '#F6F4F9', ink: '#2A2238', accent: '#7C5CBF', soft: '#E6DDF5' };
  const pc = p.colors && typeof p.colors === 'object' ? p.colors : {};
  return {
    name: str(input.name || p.name, 60) || (language === 'en' ? 'New Account' : '新账号'),
    handle: str(input.handle || p.handle, 60),
    website: str(input.website || p.website, 200),
    language,
    platforms,
    persona: str(p.persona, 1200),
    audience: str(p.audience, 800),
    tone: str(p.tone, 800),
    dos: list(p.dos, 8),
    donts: list(p.donts, 8),
    pillars,
    cta: str(p.cta, 400),
    sample: str(p.sample, 1200),
    colors: {
      bg: hex(pc.bg, fallbackColors.bg),
      ink: hex(pc.ink, fallbackColors.ink),
      accent: hex(pc.accent, fallbackColors.accent),
      soft: hex(pc.soft, fallbackColors.soft)
    }
  };
}

async function generateBrand(input) {
  const settings = getSettings();
  if (!settings.apiKey || !settings.baseUrl || !settings.model) {
    throw new Error('还没有配置 AI 接口，请先到「设置」接入 AI；也可以手动填写人设。');
  }
  const baseMessages = buildBrandMessages(input);
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    const messages = attempt === 0 ? baseMessages : withJsonReminder(baseMessages);
    try {
      const { content, finishReason } = await chatFull(messages, settings);
      let parsed;
      try {
        parsed = extractJson(content);
      } catch (e) {
        lastErr =
          finishReason === 'length'
            ? new Error('AI 输出被截断，请重试或精简业务描述。')
            : e;
        continue;
      }
      const brand = normalizeBrandProfile(parsed, input);
      if (!brand.persona && !brand.audience) {
        lastErr = new Error('AI 返回的人设内容为空，请重试。');
        continue;
      }
      return brand;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('生成人设失败，请重试。');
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
  generateBrand,
  generateImage,
  getWeeklyFreq,
  buildSlots,
  testConnection,
  extractJson,
  PLATFORM_LABELS
};
