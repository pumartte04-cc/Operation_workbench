/* 热点抓取：国内热搜榜 + 新闻 RSS，按领域分类，每 30 分钟自动刷新，缓存到 data/hot-cache.json */
const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR } = require('./db');

const CACHE_FILE = path.join(DATA_DIR, 'hot-cache.json');
const REFRESH_MS = 30 * 60 * 1000;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const CATEGORIES = {
  startup: '创业与搞钱',
  tech: '科技与 AI',
  life: '生活与女性成长'
};

/* ---------------- 文本 / 解析工具 ---------------- */

function decodeEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => {
      try {
        return String.fromCodePoint(parseInt(h, 16));
      } catch {
        return '';
      }
    })
    .replace(/&#(\d+);/g, (_, d) => {
      try {
        return String.fromCodePoint(Number(d));
      } catch {
        return '';
      }
    })
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&lsquo;|&rsquo;/g, "'")
    .replace(/&mdash;|&ndash;/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchText(url, { timeoutMs = 12000, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': UA,
        Accept: '*/*',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        ...headers
      },
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('请求超时');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function tagText(block, names) {
  for (const name of names) {
    const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
    const m = re.exec(block);
    if (m) {
      const t = decodeEntities(m[1]);
      if (t) return t;
    }
  }
  return '';
}

function parseRss(xml, limit) {
  const items = [];
  const re = /<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = re.exec(xml)) && items.length < limit) {
    const block = m[1];
    const title = tagText(block, ['title']);
    if (!title) continue;
    let link = tagText(block, ['link']);
    if (!link || !/^https?:\/\//i.test(link)) {
      const g = /<guid[^>]*>([\s\S]*?)<\/guid>/i.exec(block);
      if (g) link = decodeEntities(g[1]);
    }
    if (link && !/^https?:\/\//i.test(link)) link = '';
    const desc = tagText(block, ['description', 'summary']);
    items.push({ title, url: link, summary: desc.slice(0, 120), heat: null });
  }
  return items;
}

/* ---------------- 各来源抓取 ---------------- */

async function fetchBaidu(limit) {
  const txt = await fetchText('https://top.baidu.com/api/board?platform=wise&tab=realtime', {
    headers: { Referer: 'https://top.baidu.com/board?tab=realtime' }
  });
  const j = JSON.parse(txt);
  const cards = j.data?.cards || [];
  const first = cards[0]?.content;
  const arr = Array.isArray(first?.[0]?.content) ? first[0].content : Array.isArray(first) ? first : [];
  return arr.slice(0, limit).map((it) => ({
    title: String(it.word || it.query || '').trim(),
    url: it.url || it.rawUrl || '',
    summary: String(it.desc || '').trim().slice(0, 120),
    heat: null
  }));
}

async function fetchToutiao(limit) {
  const txt = await fetchText('https://www.toutiao.com/hot-event/hot-board/?origin=toutiao_pc');
  const j = JSON.parse(txt);
  const arr = j.data || [];
  return arr.slice(0, limit).map((it) => ({
    title: String(it.Title || '').trim(),
    url: it.Url || '',
    summary: '',
    heat: Number(it.HotValue) || null
  }));
}

async function fetchDouyin(limit) {
  const txt = await fetchText('https://www.iesdouyin.com/web/api/v2/hotsearch/billboard/word/');
  const j = JSON.parse(txt);
  const arr = j.word_list || [];
  return arr.slice(0, limit).map((it) => {
    const word = String(it.word || '').trim();
    return {
      title: word,
      url: `https://www.douyin.com/search/${encodeURIComponent(word)}`,
      summary: '',
      heat: Number(it.hot_value) || null
    };
  });
}

async function fetchBilibili(limit) {
  const txt = await fetchText('https://api.bilibili.com/x/web-interface/search/square?limit=30', {
    headers: { Referer: 'https://www.bilibili.com/' }
  });
  const j = JSON.parse(txt);
  const arr = j.data?.trending?.list || [];
  return arr.slice(0, limit).map((it) => {
    const word = String(it.show_name || it.keyword || '').trim();
    return {
      title: word,
      url: `https://search.bilibili.com/all?keyword=${encodeURIComponent(word)}`,
      summary: '',
      heat: Number(it.heat_score) || null
    };
  });
}

function rssSource(url) {
  return async (limit) => {
    const xml = await fetchText(url, { timeoutMs: 15000 });
    if (!/<rss|<feed|<item/i.test(xml)) throw new Error('返回内容不是 RSS');
    return parseRss(xml, limit);
  };
}

const SOURCES = [
  { key: 'toutiao', name: '头条热榜', kind: 'hot', lang: 'zh', category: 'life', limit: 20, run: fetchToutiao },
  { key: 'baidu', name: '百度热搜', kind: 'hot', lang: 'zh', category: 'life', limit: 20, run: fetchBaidu },
  { key: 'douyin', name: '抖音热榜', kind: 'hot', lang: 'zh', category: 'life', limit: 20, run: fetchDouyin },
  { key: 'bilibili', name: 'B站热搜', kind: 'hot', lang: 'zh', category: 'life', limit: 20, run: fetchBilibili },
  { key: '36kr', name: '36氪快讯', kind: 'news', lang: 'zh', category: 'startup', limit: 18, run: rssSource('https://www.36kr.com/feed-newsflash') },
  { key: 'tmtpost', name: '钛媒体', kind: 'news', lang: 'zh', category: 'startup', limit: 12, run: rssSource('https://www.tmtpost.com/feed') },
  { key: 'ifanr', name: '爱范儿', kind: 'news', lang: 'zh', category: 'tech', limit: 12, run: rssSource('https://www.ifanr.com/feed') },
  { key: 'sspai', name: '少数派', kind: 'news', lang: 'zh', category: 'life', limit: 12, run: rssSource('https://sspai.com/feed') },
  { key: 'techcrunch', name: 'TechCrunch', kind: 'news', lang: 'en', category: 'tech', limit: 12, run: rssSource('https://techcrunch.com/feed/') }
];

/* ---------------- 领域分类 ---------------- */

const KEYWORDS = {
  tech: [
    'AI', '人工智能', '大模型', '模型', '算法', '算力', '芯片', '半导体', '机器人', '人形机器人', '自动驾驶', '无人机',
    '低空经济', '新能源', '电动车', '手机', '苹果', 'iPhone', '华为', '小米', '特斯拉', '英伟达', 'OpenAI', 'GPT', 'ChatGPT',
    'DeepSeek', '豆包', '通义', '千问', 'Gemini', 'Claude', '字节', '腾讯', '阿里', '百度', '谷歌', '微软', 'Meta',
    '科技', '技术', '软件', '编程', '开发者', '开源', '互联网', '量子', '卫星', '航天', '5G', '6G', 'VR', 'AR',
    '显卡', '云服务', '数据', '网络安全', '硬件', '数码', '电脑', '系统', '浏览器', 'App', '应用', '智能', '屏幕',
    '电池', '发布会', '新品', '黑科技', 'Agent', 'AGI', 'SaaS', 'API', 'GitHub', 'iOS', 'Android', '鸿蒙', '折叠屏',
    'ai', 'artificial intelligence', 'model', 'llm', 'chip', 'chips', 'robot', 'robotics', 'software', 'app', 'apps',
    'tech', 'cloud', 'cybersecurity', 'quantum', 'spacex', 'openai', 'google', 'apple', 'microsoft', 'meta', 'nvidia',
    'tesla', 'iphone', 'android', 'gadget', 'hardware', 'semiconductor'
  ],
  startup: [
    '创业', '融资', '投资', '估值', 'IPO', '上市', '公司', '企业', '品牌', '商业', '生意', '赚钱', '搞钱', '副业',
    '电商', '跨境', '外贸', '出海', '独立站', '营收', '利润', '增长', '市场', '消费', '零售', '带货', '直播带货',
    '店铺', '商家', '平台', '招聘', '裁员', '就业', '职场', '自由职业', '老板', '创始人', 'CEO', '战略', '合作',
    '收购', '并购', '经济', '政策', '税', '财政', '金融', '股票', '基金', '楼市', '房产', '涨价', '降价', '补贴',
    '行业', '产业', '供应链', '工厂', '制造', '订单', '客户', '营销', '流量', '私域', '广告', '报价', '成本',
    '外贸人', '生意人', '小生意', '个体户', '工作室', '接单', '甲方', '乙方', '变现', '商业化', '客单价', '复购',
    'funding', 'raises', 'raised', 'venture', 'vc', 'ipo', 'acquisition', 'acquires', 'revenue', 'profit', 'business',
    'retail', 'ecommerce', 'e-commerce', 'trade', 'tariff', 'tariffs', 'layoffs', 'hiring', 'founder', 'founders',
    'ceo', 'valuation', 'market', 'startup', 'startups', 'merger', 'pricing', 'customers', 'sales', 'marketing'
  ],
  life: [
    '女性', '女生', '女孩', '女人', '妈妈', '婚姻', '恋爱', '情感', '心理', '情绪', '焦虑', '成长', '自律', '早起',
    '睡眠', '熬夜', '健康', '养生', '运动', '健身', '跑步', '瑜伽', '减肥', '饮食', '美食', '做饭', '护肤', '化妆',
    '穿搭', '时尚', '生活', '日常', '家居', '收纳', '旅行', '旅游', '假期', '读书', '电影', '音乐', '教育', '孩子',
    '家庭', '考研', '考试', '大学', '工作', '打工人', '上班', '下班', '周末', '冬天', '降温', '天气', '春节', '过年',
    '医院', '医生', '疾病', '流感', '感冒', '养老', '宠物', '治愈', '独居', '租房', '城市', '美食', '甜品', '咖啡',
    'travel', 'trip', 'tourism', 'hotel', 'lifestyle', 'health', 'wellness', 'women', 'family', 'food', 'culture',
    'fashion', 'beauty', 'fitness', 'holiday', 'vacation', 'parenting', 'relationship', 'mindfulness'
  ]
};

function countHits(text, kw) {
  if (/^[a-z0-9 ]+$/i.test(kw)) {
    const esc = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9])${esc}([^a-z0-9]|$)`, 'gi');
    return (text.match(re) || []).length;
  }
  return text.split(kw).length - 1;
}

function classify(title, defaultCategory) {
  const text = String(title || '');
  const lower = text.toLowerCase();
  let best = defaultCategory;
  let bestScore = 0;
  for (const cat of Object.keys(KEYWORDS)) {
    let score = 0;
    for (const kw of KEYWORDS[cat]) {
      const hit = countHits(/^[a-z0-9 ]+$/i.test(kw) ? lower : text, kw);
      if (hit) score += hit * (kw.length >= 3 ? 2 : 1);
    }
    if (cat === defaultCategory && score > 0) score += 0.5; // 同分时偏向来源默认分类
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }
  return best;
}

/* ---------------- 合并 / 缓存 / 调度 ---------------- */

function fmtHeat(n) {
  if (!n) return '';
  if (n >= 100000000) return (n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
  return String(n);
}

function normTitle(t) {
  return String(t || '')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '');
}

function roundRobin(lists) {
  const out = [];
  let i = 0;
  let any = true;
  while (any) {
    any = false;
    for (const list of lists) {
      if (i < list.length) {
        out.push(list[i]);
        any = true;
      }
    }
    i++;
  }
  return out;
}

function buildTopics(perSource) {
  const seen = new Set();
  const hotLists = [];
  const newsLists = [];
  for (const { source, items } of perSource) {
    const cleaned = [];
    for (const raw of items) {
      const title = String(raw.title || '').replace(/\s+/g, ' ').trim();
      if (!title || title.length < 2) continue;
      const key = normTitle(title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      cleaned.push({
        title,
        url: /^https?:\/\//i.test(raw.url || '') ? raw.url : '',
        source: source.name,
        sourceKey: source.key,
        kind: source.kind,
        lang: source.lang,
        category: classify(title, source.category),
        heat: raw.heat || null,
        heatText: fmtHeat(raw.heat),
        summary: raw.summary || ''
      });
    }
    (source.kind === 'hot' ? hotLists : newsLists).push(cleaned);
  }
  const merged = [...roundRobin(hotLists), ...roundRobin(newsLists)];
  merged.forEach((t, i) => {
    t.id = `h${i + 1}`;
  });
  return merged;
}

let cache = null;
let refreshing = null;

function loadCache() {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    cache = parsed && typeof parsed === 'object' ? parsed : { fetchedAt: null, topics: [], sources: [] };
  } catch {
    cache = { fetchedAt: null, topics: [], sources: [] };
  }
  if (!Array.isArray(cache.topics)) cache.topics = [];
  if (!Array.isArray(cache.sources)) cache.sources = [];
  return cache;
}

function saveCache() {
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
  } catch (e) {
    console.error('[hot] 写入缓存失败：', e.message);
  }
}

async function refreshHot() {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const results = await Promise.allSettled(
      SOURCES.map(async (source) => {
        const raw = await source.run(source.limit);
        return { source, items: (raw || []).slice(0, source.limit) };
      })
    );
    const perSource = [];
    const statuses = [];
    let succeeded = 0;
    results.forEach((r, idx) => {
      const source = SOURCES[idx];
      if (r.status === 'fulfilled' && r.value.items.length) {
        succeeded++;
        perSource.push({ source, items: r.value.items });
        statuses.push({ key: source.key, name: source.name, kind: source.kind, ok: true, count: r.value.items.length, error: '' });
      } else {
        const error = r.status === 'rejected' ? String(r.reason?.message || r.reason || '抓取失败') : '没有数据';
        statuses.push({ key: source.key, name: source.name, kind: source.kind, ok: false, count: 0, error });
      }
    });

    const prev = loadCache();
    const topics = buildTopics(perSource);
    if (topics.length) {
      cache = {
        fetchedAt: new Date().toISOString(),
        nextRefreshAt: new Date(Date.now() + REFRESH_MS).toISOString(),
        topics,
        sources: statuses,
        lastAttemptAt: new Date().toISOString()
      };
    } else {
      // 全部来源失败：保留上次缓存内容，只记录来源状态
      cache = {
        ...prev,
        sources: statuses,
        lastAttemptAt: new Date().toISOString()
      };
    }
    saveCache();
    return { ...cache, ok: succeeded > 0, succeeded, total: SOURCES.length };
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function getHot() {
  const c = loadCache();
  if (!c.fetchedAt || !c.topics.length) {
    const out = await refreshHot();
    return { ...out, refreshing: false };
  }
  const stale = Date.now() - new Date(c.fetchedAt).getTime() > REFRESH_MS;
  if (stale && !refreshing) refreshHot().catch((e) => console.error('[hot] 后台刷新失败：', e.message));
  return { ...c, refreshing: !!refreshing };
}

function startHotScheduler() {
  const c = loadCache();
  const age = c.fetchedAt ? Date.now() - new Date(c.fetchedAt).getTime() : Infinity;
  if (age > REFRESH_MS) {
    refreshHot().catch((e) => console.error('[hot] 启动抓取失败：', e.message));
  }
  const timer = setInterval(() => {
    refreshHot().catch((e) => console.error('[hot] 定时抓取失败：', e.message));
  }, REFRESH_MS);
  if (timer.unref) timer.unref();
}

module.exports = { getHot, refreshHot, startHotScheduler, CATEGORIES, REFRESH_MS };
