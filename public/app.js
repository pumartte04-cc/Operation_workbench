/* Sunhwa 运营工作台 — 前端逻辑（无构建、原生 JS） */

const PLATFORMS = {
  xiaohongshu: { label: '小红书', short: '小红书', size: [1080, 1440] },
  instagram: { label: 'Instagram', short: 'IG', size: [1080, 1080] },
  x: { label: 'X (Twitter)', short: 'X', size: [1600, 900] },
  tiktok: { label: 'TikTok', short: 'TikTok', size: [1080, 1920] }
};
const TYPES = { idea: '想法', material: '素材', note: '资料', link: '链接', image: '图片', topic: '选题' };
const TYPE_ICONS = { idea: '💡', material: '🧩', note: '📄', link: '🔗', image: '🖼️', topic: '🎯' };
const STATUS = { draft: '草稿', approved: '已确认', published: '已发布' };
const LEAD_STATUS = { new: '新线索', contacted: '已联系', quoted: '已报价', won: '已成交', lost: '已流失' };
const LEAD_STATUS_BADGE = { new: 'blue', contacted: 'amber', quoted: 'amber', won: 'green', lost: 'red' };
const LEAD_PLATFORMS = { xiaohongshu: '小红书', instagram: 'Instagram', x: 'X (Twitter)', tiktok: 'TikTok', referral: '转介绍', other: '其他' };
const NAV = [
  { id: 'today', label: '今日产出', icon: 'today' },
  { id: 'plan', label: '内容计划', icon: 'plan' },
  { id: 'hot', label: '热点', icon: 'hot' },
  { id: 'quick', label: '快速记录', icon: 'quick' },
  { id: 'library', label: '素材库', icon: 'library' },
  { id: 'calendar', label: '内容日历', icon: 'calendar' },
  { id: 'leads', label: '获客线索', icon: 'leads' },
  { id: 'brands', label: '品牌人设', icon: 'brands' },
  { id: 'settings', label: '设置', icon: 'settings' }
];
const ICONS = {
  today:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  plan:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M8 2v4M16 2v4M3 10h18M8 14h3M8 17h6"/></svg>',
  hot:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4.4 0 7.5-2.9 7.5-7 0-3.1-1.7-5.4-4-7.4.2 1.6-.4 3-1.7 3.7.3-2.7-.8-5.7-3.8-7.8.1 2.5-1.1 4.2-2.7 6C5.9 11 4.5 12.9 4.5 15c0 4.1 3.1 7 7.5 7Z"/></svg>',
  quick:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3 4 14h6l-1 7 9-11h-6l1-7Z"/></svg>',
  library:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg>',
  calendar:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  leads:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>',
  brands:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h6M14 18h6"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="12" cy="18" r="2"/></svg>'
};

/* ---------------- 世界时钟 & 发布时机 ---------------- */

const CLOCK_CITIES = [
  { id: 'shanghai', name: '北京', tz: 'Asia/Shanghai' },
  { id: 'london', name: '伦敦', tz: 'Europe/London' },
  { id: 'newyork', name: '纽约', tz: 'America/New_York' },
  { id: 'losangeles', name: '洛杉矶', tz: 'America/Los_Angeles' },
  { id: 'dubai', name: '迪拜', tz: 'Asia/Dubai' },
  { id: 'sydney', name: '悉尼', tz: 'Australia/Sydney' }
];

/* windows 为「目标市场当地时间」的推荐发布区间（分钟，0-1440） */
const POSTING_RULES = {
  xiaohongshu: { city: 'shanghai', windows: [[720, 810], [1200, 1350]], note: '午休和睡前是浏览高峰' },
  x: { city: 'newyork', windows: [[540, 660]], note: '美东工作日上班前到上午' },
  instagram: { city: 'newyork', windows: [[660, 780], [1140, 1260]], note: '午间休息和晚间放松' },
  tiktok: { city: 'losangeles', windows: [[1080, 1260]], note: '美西晚间放松时段' }
};

function cityTime(tz, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', hour: '2-digit', minute: '2-digit' })
      .formatToParts(date)
      .reduce((acc, p) => {
        acc[p.type] = p.value;
        return acc;
      }, {});
    const hour = Number(parts.hour) % 24;
    const minute = Number(parts.minute);
    return {
      hour,
      minute,
      hm: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
      day: hour >= 6 && hour < 18
    };
  } catch {
    return { hour: 0, minute: 0, hm: '--:--', day: false };
  }
}
function tzOffsetMinutes(tz, date = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
      .formatToParts(date)
      .reduce((acc, p) => {
        acc[p.type] = p.value;
        return acc;
      }, {});
    const asUTC = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
      Number(parts.second)
    );
    return Math.round((asUTC - date.getTime()) / 60000);
  } catch {
    return 0;
  }
}
function fmtMinutes(m) {
  m = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}
function localWindowText(rule) {
  return rule.windows.map(([s, e]) => `${fmtMinutes(s)}–${fmtMinutes(e)}`).join(' / ');
}
function beijingWindowText(rule) {
  const city = CLOCK_CITIES.find((c) => c.id === rule.city);
  const diff = tzOffsetMinutes(city.tz) - tzOffsetMinutes('Asia/Shanghai');
  return rule.windows.map(([s, e]) => `${fmtMinutes(s - diff)}–${fmtMinutes(e - diff)}`).join(' / ');
}
function timingStatus(rule, now = new Date()) {
  const city = CLOCK_CITIES.find((c) => c.id === rule.city);
  const t = cityTime(city.tz, now);
  const mins = t.hour * 60 + t.minute;
  for (const [s, e] of rule.windows) {
    if (mins >= s && mins < e) return { state: 'good', label: '黄金时段' };
  }
  let next = Infinity;
  for (const [s] of rule.windows) {
    let d = s - mins;
    if (d < 0) d += 1440;
    next = Math.min(next, d);
  }
  if (next <= 120) return { state: 'soon', label: `${next} 分钟后` };
  return { state: 'idle', label: '未到时段' };
}
function timingPanelHtml() {
  return `<section class="timing-panel" aria-label="发布时机建议">
    <div class="timing-head">
      <h2>发布时机</h2>
      <p class="hint">按目标市场当地时间推荐，已换算为北京时间，状态实时更新</p>
    </div>
    <div class="timing-grid">
      ${Object.entries(POSTING_RULES)
        .map(([platform, rule]) => {
          const city = CLOCK_CITIES.find((c) => c.id === rule.city);
          const st = timingStatus(rule);
          return `<div class="timing-tile">
            <div class="tt-top">
              <span class="badge plat-${platform}">${platformLabel(platform)}</span>
              <span class="tt-status ${st.state}" data-platform="${platform}">${st.label}</span>
            </div>
            <div class="tt-row"><span class="tt-k">目标市场</span><span class="tt-v">${city.name}<span class="tt-live mono js-live-time" data-tz="${city.tz}">--:--</span></span></div>
            <div class="tt-row"><span class="tt-k">当地时间</span><span class="tt-v mono">${localWindowText(rule)}</span></div>
            <div class="tt-row"><span class="tt-k">北京时间</span><span class="tt-v mono">${beijingWindowText(rule)}</span></div>
            <div class="tt-note">${rule.note}</div>
          </div>`;
        })
        .join('')}
    </div>
  </section>`;
}
function renderClockbar() {
  const wrap = document.getElementById('world-clocks');
  if (!wrap) return;
  wrap.innerHTML = CLOCK_CITIES.map(
    (c) =>
      `<span class="clock" data-tz="${c.tz}"><span class="clock-city">${c.name}</span><span class="clock-time mono">--:--</span><span class="clock-dot"></span></span>`
  ).join('');
  refreshLiveClocks();
  setInterval(refreshLiveClocks, 1000);
}
function refreshLiveClocks() {
  const now = new Date();
  document.querySelectorAll('#world-clocks .clock[data-tz]').forEach((el) => {
    const t = cityTime(el.dataset.tz, now);
    const timeEl = el.querySelector('.clock-time');
    if (timeEl) timeEl.textContent = t.hm;
    el.classList.toggle('is-day', t.day);
  });
  document.querySelectorAll('.js-live-time[data-tz]').forEach((el) => {
    el.textContent = cityTime(el.dataset.tz, now).hm;
  });
  document.querySelectorAll('.tt-status[data-platform]').forEach((el) => {
    const rule = POSTING_RULES[el.dataset.platform];
    if (!rule) return;
    const st = timingStatus(rule, now);
    el.textContent = st.label;
    el.className = 'tt-status ' + st.state;
  });
}

const state = {
  brands: [],
  settings: null,
  items: [],
  today: null,
  todayItems: [],
  todayPosts: [],
  todayPlan: [],
  allPosts: [],
  pendingAutoGenerate: false
};

/* ---------------- 工具函数 ---------------- */

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
/* 日期工具（按 UTC 计算，避免时区偏移；周计划从周日开始） */
function parseDateStr(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if (!m) return new Date(Date.UTC(2026, 0, 1));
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
const WEEKDAY_NAMES = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
function weekdayOf(s) {
  return WEEKDAY_NAMES[parseDateStr(s).getUTCDay()];
}
function fmtDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getMonth() + 1}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function platformLabel(id) {
  return PLATFORMS[id]?.label || id;
}
function brandShort(id) {
  if (id === 'all') return '通用';
  const b = state.brands.find((x) => x.id === id);
  return b ? b.name.split(' · ')[0] : id;
}
/* 标签统一格式：#标签1 #标签2（空格分隔，方便直接复制） */
function formatHashtags(tags) {
  return (tags || [])
    .map((h) => '#' + String(h).replace(/^#+/, '').trim())
    .filter((h) => h !== '#')
    .join(' ');
}
function parseHashtags(str) {
  return String(str || '')
    .split(/[\s,，、]+/)
    .map((s) => s.replace(/^#+/, '').trim())
    .filter(Boolean);
}

async function api(path, opts = {}) {
  const init = { method: opts.method || 'GET', headers: {} };
  if (opts.body !== undefined) {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(opts.body);
  }
  const res = await fetch(path, init);
  let data = {};
  try {
    data = await res.json();
  } catch {}
  if (!res.ok) throw new Error(data.error || `请求失败 (${res.status})`);
  return data;
}

function toast(msg, type = '') {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .25s';
    setTimeout(() => el.remove(), 260);
  }, 2400);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('已复制到剪贴板');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast('已复制到剪贴板');
  }
}

function openModal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = html;
  const backdrop = root.querySelector('.modal-backdrop');
  if (!backdrop) return root;
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelectorAll('[data-close], .modal-close').forEach((b) => b.addEventListener('click', closeModal));
  return backdrop;
}
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

/* ---------------- 自定义下拉框（替换所有原生 select 的样式） ---------------- */

function enhanceSelects(root) {
  if (!root) return;
  root.querySelectorAll('select.select:not([data-cs-ready])').forEach((sel) => {
    sel.dataset.csReady = '1';
    const wrap = document.createElement('div');
    wrap.className =
      'cs' +
      (sel.classList.contains('sm') ? ' sm' : '') +
      (sel.classList.contains('status-select') ? ' status-select' : '');
    if (sel.id) wrap.dataset.for = sel.id;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
    btn.innerHTML =
      '<span class="cs-label"></span><span class="cs-chev"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span>';

    const menu = document.createElement('div');
    menu.className = 'cs-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    const options = [...sel.options].map((opt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-opt';
      b.setAttribute('role', 'option');
      b.dataset.value = opt.value;
      b.textContent = opt.textContent;
      if (opt.disabled) b.disabled = true;
      menu.appendChild(b);
      return b;
    });

    const sync = () => {
      const cur = sel.options[sel.selectedIndex];
      btn.querySelector('.cs-label').textContent = cur ? cur.textContent : '';
      options.forEach((b) => {
        const on = b.dataset.value === sel.value;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
    };
    const setOpen = (open) => {
      if (open) closeAllCustomSelects(wrap);
      wrap.classList.toggle('open', open);
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        const rect = btn.getBoundingClientRect();
        wrap.classList.toggle('drop-up', window.innerHeight - rect.bottom < 240 && rect.top > 260);
      }
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      setOpen(menu.hidden);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setOpen(true);
        const cur = options.find((b) => b.classList.contains('is-selected')) || options[0];
        if (cur) cur.focus();
      }
    });
    menu.addEventListener('keydown', (e) => {
      const idx = options.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        options[Math.min(options.length - 1, idx + 1)]?.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        options[Math.max(0, idx - 1)]?.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        btn.focus();
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    });
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('.cs-opt');
      if (!b || b.disabled) return;
      e.stopPropagation();
      const changed = sel.value !== b.dataset.value;
      sel.value = b.dataset.value;
      sync();
      setOpen(false);
      btn.focus();
      if (changed) sel.dispatchEvent(new Event('change', { bubbles: true }));
    });

    sel.addEventListener('change', sync);
    sel.classList.add('cs-native');
    sel.setAttribute('tabindex', '-1');
    sel.setAttribute('aria-hidden', 'true');
    sel.parentNode.insertBefore(wrap, sel);
    wrap.appendChild(btn);
    wrap.appendChild(menu);
    wrap.appendChild(sel);
    sync();
  });
}
function closeAllCustomSelects(except) {
  document.querySelectorAll('.cs.open').forEach((w) => {
    if (w === except) return;
    w.classList.remove('open');
    const m = w.querySelector('.cs-menu');
    if (m) m.hidden = true;
    const b = w.querySelector('.cs-btn');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.cs')) closeAllCustomSelects();
});

/* 单行输入框内容过长时，支持鼠标滚轮左右滑动查看完整内容 */
document.addEventListener(
  'wheel',
  (e) => {
    const el = e.target.closest && e.target.closest('input.input');
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const type = (el.type || 'text').toLowerCase();
    if (['number', 'date', 'color', 'checkbox', 'radio', 'file', 'password'].includes(type)) return;
    const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!delta) return;
    el.scrollLeft += delta;
    e.preventDefault();
  },
  { passive: false }
);

/* ---------------- 主题切换（暗色默认，可切浅色） ---------------- */

function applyTheme(theme) {
  const t = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', t === 'light' ? '#f6f4f9' : '#121212');
}
function initThemeToggle() {
  applyTheme(document.documentElement.dataset.theme);
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next);
    try {
      localStorage.setItem('sunhwa:theme', next);
    } catch {}
  });
}

/* ---------------- 手机访问（公网 / 内网地址 + 二维码） ---------------- */

function buildPhoneUrl(host, port) {
  let h = String(host || '').trim().replace(/\/+$/, '');
  if (!h) return '';
  const hadProto = /^https?:\/\//i.test(h);
  if (!hadProto) h = 'http://' + h;
  try {
    const u = new URL(h);
    if (!u.port && (u.protocol === 'http:' || !hadProto)) u.port = String(port);
    return u.toString().replace(/\/$/, '');
  } catch {
    return h;
  }
}

async function openPhoneModal() {
  let data = { urls: [], port: 5178, publicIp: '' };
  try {
    data = await api('/api/network');
  } catch {}
  const port = data.port || 5178;
  let customHost = '';
  try {
    customHost = localStorage.getItem('sunhwa:publicHost') || '';
  } catch {}
  let scope = 'public';
  let publicHost = customHost || data.publicIp || '';
  const lanUrls = data.urls || [];

  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal phone-modal" style="max-width:540px">
      <div class="modal-head"><h2>手机访问工作台</h2><button class="modal-close" type="button">✕</button></div>
      <div class="seg phone-scope" id="ph-scope">
        <button type="button" data-scope="public">公网地址</button>
        <button type="button" data-scope="lan">内网地址</button>
      </div>
      <div id="ph-content"></div>
    </div>
  </div>`);
  const content = backdrop.querySelector('#ph-content');
  const scopeBtns = [...backdrop.querySelectorAll('#ph-scope button')];

  const renderPhone = () => {
    scopeBtns.forEach((b) => b.classList.toggle('active', b.dataset.scope === scope));
    const isPublic = scope === 'public';
    const url = isPublic ? buildPhoneUrl(publicHost, port) : lanUrls[0] || '';
    let body = '';
    if (isPublic) {
      body += `<div class="phone-public-row">
        <input class="input sm" id="ph-public-host" value="${esc(publicHost)}" placeholder="公网 IP 或域名，例如 your.domain.com">
        <button class="btn btn-ghost btn-sm" id="ph-refresh-public" type="button">刷新公网 IP</button>
      </div>`;
    }
    if (url) {
      body += `<div class="phone-qr" id="phone-qr"></div>
        <div class="phone-url">${esc(url)}</div>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" id="ph-copy" type="button">复制地址</button>
          <a class="btn btn-ghost btn-sm" href="${esc(url)}/#/quick" target="_blank" rel="noopener">在电脑上预览手机版</a>
        </div>`;
    } else if (isPublic) {
      body += `<div class="error-box" style="text-align:left">还没有获取到公网 IP。可以点「刷新公网 IP」，或手动填写你的公网 IP / 域名。</div>`;
    } else {
      body += `<div class="error-box" style="text-align:left">没有检测到局域网地址。请确认电脑已连接 Wi-Fi 或网线后重启工作台。</div>
        <div class="hint">也可以打开命令提示符输入 <code>ipconfig</code> 查看 IPv4 地址，再用手机访问 http://电脑IP:${esc(port)}</div>`;
    }
    if (isPublic) {
      body += `<ol class="phone-steps">
        <li>手机用流量或其他网络扫码，或在手机浏览器输入上方地址。</li>
        <li>公网访问需要把路由器的 ${esc(port)} 端口映射到这台电脑，或使用内网穿透 / 反向代理域名。</li>
        <li>如果自动检测到公网 IP 仍打不开，请检查端口映射和电脑防火墙设置。</li>
        <li>公网暴露有安全风险：建议只在需要时开启，用完关闭端口映射，不要发给不信任的人。</li>
      </ol>
      <div class="phone-note">公网 IP 是运行时实时检测的，不会写入代码仓库。自动检测失败时，可以在上方手动填写公网 IP 或域名（只保存在本机浏览器）。</div>`;
    } else {
      body += `<ol class="phone-steps">
        <li>手机和电脑连接同一个 Wi-Fi。</li>
        <li>用手机相机或微信扫一扫二维码，或在手机浏览器直接输入上面的地址。</li>
        <li>打开后在浏览器菜单选「添加到主屏幕」，以后像 App 一样一点就开。</li>
        <li>电脑上的工作台要保持运行；Windows 首次弹出防火墙提示时，勾选「专用网络」并允许访问。</li>
      </ol>`;
    }
    content.innerHTML = body;

    const input = content.querySelector('#ph-public-host');
    if (input) {
      input.addEventListener('change', () => {
        publicHost = input.value.trim();
        try {
          localStorage.setItem('sunhwa:publicHost', publicHost);
        } catch {}
        renderPhone();
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') input.blur();
      });
    }
    const refreshBtn = content.querySelector('#ph-refresh-public');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', async () => {
        refreshBtn.disabled = true;
        refreshBtn.textContent = '正在获取…';
        try {
          const res = await api('/api/network?refresh=1');
          if (res.publicIp) {
            publicHost = res.publicIp;
            try {
              localStorage.setItem('sunhwa:publicHost', publicHost);
            } catch {}
            toast('已获取公网 IP：' + res.publicIp);
          } else {
            toast('公网 IP 获取失败，请检查网络或手动填写', 'err');
          }
        } catch (e) {
          toast(e.message || '公网 IP 获取失败', 'err');
        }
        renderPhone();
      });
    }
    const qrEl = content.querySelector('#phone-qr');
    if (qrEl && window.QRCode && url) {
      try {
        new QRCode(qrEl, {
          text: url,
          width: 168,
          height: 168,
          colorDark: '#141118',
          colorLight: '#ffffff',
          correctLevel: QRCode.CorrectLevel.M
        });
      } catch {
        qrEl.remove();
      }
    }
    const copyBtn = content.querySelector('#ph-copy');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(url));
  };

  scopeBtns.forEach((b) => {
    b.addEventListener('click', () => {
      scope = b.dataset.scope;
      renderPhone();
    });
  });
  renderPhone();
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = String(dataUrl).split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] || 'image/png';
  const bin = atob(b64 || '');
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

/* ---------------- 初始化 / 路由 ---------------- */

async function init() {
  try {
    const [b, s] = await Promise.all([api('/api/brands'), api('/api/settings')]);
    state.brands = b.brands;
    state.settings = s.settings;
  } catch (e) {
    document.getElementById('main').innerHTML = `<div class="error-box">无法连接服务：${esc(e.message)}</div>`;
    return;
  }
  const first = state.brands[0];
  state.today = {
    date: localDate(),
    brandId: first?.id || '',
    platforms: first ? [...(first.platforms || [])] : [],
    brief: '',
    itemIds: new Set(),
    count: 1,
    loading: false,
    plan: '',
    bestTimes: {},
    error: ''
  };
  loadBrief();
  renderClockbar();
  initThemeToggle();
  const phoneBtn = document.getElementById('phone-btn');
  if (phoneBtn) phoneBtn.addEventListener('click', openPhoneModal);
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
  window.addEventListener('hashchange', render);
  await render();
  // 调试用：?preview=card 自动打开第一张内容配图卡；?preview=phone 打开手机访问弹窗
  const preview = new URLSearchParams(location.search).get('preview');
  if (preview === 'card') {
    const { posts } = await api('/api/posts');
    if (posts[0]) openCardModal(posts[0], state.brands.find((b) => b.id === posts[0].brand), null);
  } else if (preview === 'phone') {
    openPhoneModal();
  }
}

function currentRoute() {
  const h = location.hash.replace(/^#\/?/, '');
  return ['today', 'plan', 'hot', 'quick', 'library', 'calendar', 'leads', 'brands', 'settings'].includes(h) ? h : 'today';
}

async function render() {
  const route = currentRoute();
  renderNav(route);
  renderAiStatus();
  const main = document.getElementById('main');
  try {
    if (!state.brands.length && route !== 'settings' && route !== 'brands') {
      await viewOnboarding(main);
      refreshLiveClocks();
      return;
    }
    if (route === 'today') await viewToday(main);
    else if (route === 'plan') await viewPlan(main);
    else if (route === 'hot') await viewHot(main);
    else if (route === 'quick') await viewQuick(main);
    else if (route === 'library') await viewLibrary(main);
    else if (route === 'calendar') await viewCalendar(main);
    else if (route === 'leads') await viewLeads(main);
    else if (route === 'brands') await viewBrands(main);
    else if (route === 'settings') await viewSettings(main);
    refreshLiveClocks();
  } catch (e) {
    main.innerHTML = `<div class="error-box">加载失败：${esc(e.message)}</div>`;
  }
}

function renderNav(route) {
  document.getElementById('nav').innerHTML = NAV.map(
    (n) => `<a href="#/${n.id}" class="${n.id === route ? 'active' : ''}"><span class="nav-ic">${ICONS[n.icon] || ''}</span>${n.label}</a>`
  ).join('');
}

function renderAiStatus() {
  const el = document.getElementById('ai-status');
  if (!el || !state.settings) return;
  const on = state.settings.hasApiKey && state.settings.baseUrl && state.settings.model;
  el.className = 'ai-status' + (on ? ' on' : '');
  el.innerHTML = `<span class="dot"></span><span>${on ? 'AI 已连接 · ' + esc(state.settings.model) : '未配置 AI · 离线草稿'}</span>`;
  el.onclick = () => {
    location.hash = '#/settings';
  };
  el.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      location.hash = '#/settings';
    }
  };
}

/* ---------------- 首次使用引导（没有人设时） ---------------- */

function aiConfigured() {
  const s = state.settings || {};
  return !!(s.hasApiKey && s.baseUrl && s.model);
}

async function viewOnboarding(main) {
  const aiOn = aiConfigured();
  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>开始使用</h1>
      <p class="sub">先接入 AI，再创建属于你的账号人设，然后就可以开始每日内容产出。</p>
    </div>
  </div>
  <div class="onboard-grid">
    <section class="card onboard-step ${aiOn ? 'done' : ''}">
      <div class="onboard-num">${aiOn ? '✓' : '1'}</div>
      <div class="onboard-body">
        <div class="onboard-title">接入 AI 接口 <span class="badge ${aiOn ? 'green' : ''}">${aiOn ? '已连接' : '未配置'}</span></div>
        <div class="onboard-desc">填写 OpenAI 兼容的接口地址、模型和 API Key。Key 只保存在本机 data/settings.json，不会上传到 GitHub。</div>
        <button class="btn ${aiOn ? 'btn-ghost' : 'btn-primary'}" id="ob-settings" type="button">${aiOn ? '查看 AI 设置' : '去设置 AI 接口'}</button>
      </div>
    </section>
    <section class="card onboard-step ${aiOn ? 'current' : ''}">
      <div class="onboard-num">2</div>
      <div class="onboard-body">
        <div class="onboard-title">创建品牌人设</div>
        <div class="onboard-desc">告诉工作台这个账号是谁、面向谁、用什么语气说话。可以自己填写，也可以接入 AI 后让 AI 根据你的业务一键生成完整人设，再修改保存。</div>
        <div class="onboard-actions">
          <button class="btn btn-primary" id="ob-brand" type="button">创建品牌人设</button>
          <button class="btn btn-ghost" id="ob-manual" type="button">手动填写</button>
        </div>
        <div class="hint">${aiOn ? 'AI 会生成人设、受众、语气、内容栏目、CTA 和语气样例，生成后你可以逐项检查修改。' : '还没接入 AI：可以先手动创建；接入 AI 后也可以让 AI 帮你生成人设。'}</div>
      </div>
    </section>
    <section class="card onboard-step muted">
      <div class="onboard-num">3</div>
      <div class="onboard-body">
        <div class="onboard-title">开始今日产出</div>
        <div class="onboard-desc">创建人设后，在「今日产出」写下今天做了什么，就能生成小红书 / Instagram / X / TikTok 的文案与配图卡。</div>
        <span class="badge">创建人设后开启</span>
      </div>
    </section>
  </div>
  <div class="onboard-note">所有人设、素材、内容和配置都只保存在本机的 data/ 目录；代码仓库不包含任何人设数据，每个人接入 AI 后创建自己的账号人设。</div>`;
  main.querySelector('#ob-settings')?.addEventListener('click', () => {
    location.hash = '#/settings';
  });
  main.querySelector('#ob-brand')?.addEventListener('click', () => openBrandAddModal({ focusAi: true }));
  main.querySelector('#ob-manual')?.addEventListener('click', () => openBrandAddModal({}));
}

/* ---------------- 今日产出 ---------------- */

function briefKey(brandId, date) {
  return `sunhwa:brief:${brandId}:${date}`;
}
function loadBrief() {
  const t = state.today;
  t.brief = localStorage.getItem(briefKey(t.brandId, t.date)) || '';
}
function saveBrief(v) {
  const t = state.today;
  t.brief = v;
  localStorage.setItem(briefKey(t.brandId, t.date), v);
}

function postCardHtml(p) {
  const it = p.image_text || {};
  return `<article class="post-card card" data-id="${p.id}">
    <div class="post-head">
      <span class="badge plat-${p.platform}">${platformLabel(p.platform)}</span>
      <span class="post-reason">${esc(p.reason || '')}</span>
      ${p.image ? `<img class="post-thumb" src="${esc(p.image)}" alt="">` : ''}
      <select class="select sm status-select" data-field="status">
        ${Object.entries(STATUS)
          .map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`)
          .join('')}
      </select>
    </div>
    <input class="input post-title-input" data-field="title" value="${esc(p.title)}" placeholder="标题">
    <textarea class="textarea post-body-input" data-field="body" placeholder="正文">${esc(p.body)}</textarea>
    <div class="post-tags-row">
      <label>标签</label>
      <input class="input sm" data-field="hashtags" value="${esc(formatHashtags(p.hashtags || []))}" placeholder="#标签1 #标签2">
    </div>
    <details class="post-extra">
      <summary>配图文案 / 配图建议 / 选题说明</summary>
      <div class="post-extra-body">
        <div class="form-grid">
          <div class="field field-eq"><label>卡片标题</label><input class="input sm" data-field="image_text.title" value="${esc(it.title || '')}"></div>
          <div class="field field-eq"><label>配图建议</label><textarea class="textarea sm" rows="2" data-field="image_idea" placeholder="配图建议">${esc(p.image_idea || '')}</textarea></div>
        </div>
        <div class="field"><label>卡片要点（每行一条）</label><textarea class="textarea" rows="3" data-field="image_text.points">${esc((it.points || []).join('\n'))}</textarea></div>
      </div>
    </details>
    <div class="post-foot">
      <span class="save-hint" data-hint>已保存</span>
      <span class="spacer"></span>
      <button class="btn btn-primary btn-sm" data-act="publish">发布</button>
      <button class="btn btn-soft btn-sm" data-act="copy">复制文案</button>
      <button class="btn btn-ghost btn-sm" data-act="card">生成配图</button>
      <button class="btn btn-danger btn-sm" data-act="delete">删除</button>
    </div>
  </article>`;
}

function bindPostCards(container, list) {
  container.querySelectorAll('.post-card').forEach((card) => {
    const id = Number(card.dataset.id);
    const hint = card.querySelector('[data-hint]');
    let timer = null;
    const findPost = () => list.find((x) => x.id === id);
    const collect = () => {
      const p = findPost();
      if (!p) return null;
      p.title = card.querySelector('[data-field="title"]').value;
      p.body = card.querySelector('[data-field="body"]').value;
      p.hashtags = parseHashtags(card.querySelector('[data-field="hashtags"]').value);
      p.image_text = {
        title: card.querySelector('[data-field="image_text.title"]').value,
        points: card
          .querySelector('[data-field="image_text.points"]')
          .value.split('\n')
          .map((s) => s.trim())
          .filter(Boolean)
      };
      p.image_idea = card.querySelector('[data-field="image_idea"]').value;
      p.status = card.querySelector('[data-field="status"]').value;
      return p;
    };
    const save = async () => {
      const p = collect();
      if (!p) return;
      hint.textContent = '保存中…';
      hint.className = 'save-hint saving';
      try {
        const { post } = await api(`/api/posts/${id}`, {
          method: 'PUT',
          body: {
            title: p.title,
            body: p.body,
            hashtags: p.hashtags,
            image_text: p.image_text,
            image_idea: p.image_idea,
            status: p.status
          }
        });
        Object.assign(p, post);
        hint.textContent = '已保存';
        hint.className = 'save-hint saved';
      } catch (e) {
        hint.textContent = '保存失败';
        hint.className = 'save-hint';
        toast(e.message, 'err');
      }
    };
    const schedule = () => {
      hint.textContent = '未保存…';
      hint.className = 'save-hint';
      clearTimeout(timer);
      timer = setTimeout(save, 700);
    };
    card.addEventListener('input', (e) => {
      if (e.target.dataset.field) schedule();
    });
    card.addEventListener('change', (e) => {
      if (e.target.dataset.field === 'status') {
        clearTimeout(timer);
        save();
      } else if (e.target.dataset.field === 'hashtags') {
        e.target.value = formatHashtags(parseHashtags(e.target.value));
        schedule();
      }
    });
    card.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      const p = collect();
      if (!p) return;
      if (act === 'publish') {
        clearTimeout(timer);
        await save();
        openPublishModal(p, () => render());
      } else if (act === 'copy') {
        const tags = formatHashtags(p.hashtags || []);
        copyText([p.title, p.body, tags].filter(Boolean).join('\n\n'));
      } else if (act === 'card') {
        const brand = state.brands.find((b) => b.id === p.brand);
        openCardModal(p, brand, (url) => {
          p.image = url;
          let img = card.querySelector('.post-thumb');
          if (!img) {
            img = document.createElement('img');
            img.className = 'post-thumb';
            img.alt = '';
            const sel = card.querySelector('.status-select');
            card.querySelector('.post-head').insertBefore(img, sel);
          }
          img.src = url;
        });
      } else if (act === 'delete') {
        if (!confirm('确定删除这条内容吗？')) return;
        try {
          await api(`/api/posts/${id}`, { method: 'DELETE' });
          card.remove();
          const idx = list.findIndex((x) => x.id === id);
          if (idx >= 0) list.splice(idx, 1);
          toast('已删除');
        } catch (err) {
          toast(err.message, 'err');
        }
      }
    });
  });
}

function planBriefText(plan, brand) {
  const zh = brand?.language !== 'en';
  if (zh) {
    return `选题：${plan.topic}${plan.pillar ? `\n栏目：${plan.pillar}` : ''}${plan.angle ? '\n切入角度：' + plan.angle : ''}\n请结合我的真实经历和业务细节来写，给出具体场景、步骤或案例，不要写成泛泛的观点文。`;
  }
  return `Topic: ${plan.topic}${plan.pillar ? `\nPillar: ${plan.pillar}` : ''}${plan.angle ? '\nAngle: ' + plan.angle : ''}\nUse concrete details, a real scene or practical steps instead of generic advice.`;
}

function todayPlanHtml(plans) {
  if (!plans || !plans.length) return '';
  return `<div class="today-plan card">
    <div class="today-plan-head"><span>今日计划</span><a href="#/plan" class="hint" style="text-decoration:none">查看内容计划 →</a></div>
    ${plans
      .map(
        (pl) => `<div class="today-plan-row">
          <span class="badge plat-${pl.platform}">${platformLabel(pl.platform)}</span>
          <div class="tp-main">
            <div class="tp-topic">${esc(pl.topic)}</div>
            ${pl.angle ? `<div class="tp-angle">${esc(pl.angle)}</div>` : ''}
          </div>
          <button class="btn btn-soft btn-sm" type="button" data-plan-use="${pl.id}">采用</button>
        </div>`
      )
      .join('')}
  </div>`;
}

async function viewToday(main) {
  const t = state.today;
  const brand = state.brands.find((b) => b.id === t.brandId) || state.brands[0];
  if (!brand) return viewOnboarding(main);
  const [{ posts }, { items }, { plans: todayPlan }] = await Promise.all([
    api(`/api/posts?date=${encodeURIComponent(t.date)}`),
    api(`/api/items?brand=${encodeURIComponent(t.brandId)}`),
    api(`/api/plan?date=${encodeURIComponent(t.date)}&brand=${encodeURIComponent(t.brandId)}`)
  ]);
  state.todayPosts = posts;
  state.todayItems = items;
  state.todayPlan = todayPlan || [];

  const plan = t.plan || posts[0]?.plan_summary || '';
  const timesHtml = Object.entries(t.bestTimes || {})
    .filter(([, v]) => v)
    .map(([k, v]) => `<span class="time-pill">${platformLabel(k)} 建议 ${esc(v)}</span>`)
    .join('');

  const matHtml = items.length
    ? items
        .map(
          (it) => `<label class="mat-row">
            <input type="checkbox" data-item="${it.id}" ${t.itemIds.has(it.id) ? 'checked' : ''}>
            <div>
              <div class="mat-title">${esc(it.title || (it.content || '').slice(0, 30) || TYPES[it.type])}</div>
              ${it.content ? `<div class="mat-snip">${esc(it.content)}</div>` : ''}
              <div class="mat-meta">
                <span class="badge">${TYPES[it.type] || it.type}</span>
                ${(it.tags || []).slice(0, 3).map((tag) => `<span class="item-tag">#${esc(tag)}</span>`).join('')}
                ${it.used ? '<span class="badge green">已用</span>' : ''}
              </div>
            </div>
          </label>`
        )
        .join('')
    : `<div class="mat-empty">素材库还没有内容，<a href="#/library">去添加 →</a></div>`;

  const briefPlaceholder =
    brand.language === 'en'
      ? 'What did you do today? Any trips, clients, materials or updates?\nE.g. We arranged a 3-day sourcing trip for a buyer from Germany...'
      : '今天做了什么、有什么素材、想表达什么…\n例如：早上 6 点半起床跑步，上午帮客户改了独立站首页，下午见了一个做外贸的客户…';

  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>今日产出</h1>
      <p class="sub">写下今天做了什么，选好平台，剩下的交给工作台。</p>
    </div>
    <div class="date-box">
      <label>日期</label>
      <input type="date" class="input sm" id="t-date" value="${t.date}" style="width:auto">
    </div>
  </div>
  ${timingPanelHtml()}
  <div class="today-grid">
    <section class="card form-card">
      <div class="form-section">
        <div class="sec-label">品牌 / 人设</div>
        <div class="brand-seg">
          ${state.brands
            .map(
              (b) => `<button class="brand-opt ${b.id === t.brandId ? 'active' : ''}" data-brand="${b.id}">
                <div class="bo-name">${esc(b.name)}</div>
                <div class="bo-sub">${(b.platforms || [])
                  .map((p) => PLATFORMS[p]?.short || p)
                  .join(' / ')} · ${b.language === 'en' ? '英文官方' : '中文个人 IP'}</div>
              </button>`
            )
            .join('')}
        </div>
      </div>

      <div class="form-section">
        <div class="sec-label">发布平台</div>
        <div class="chips" id="t-platforms">
          ${Object.entries(PLATFORMS)
            .map(
              ([id, p]) =>
                `<button class="chip ${t.platforms.includes(id) ? 'active' : ''}" data-plat="${id}">${p.label}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="form-section">
        <div class="sec-label"><span>今日简报</span><span class="hint">自动保存</span></div>
        <textarea class="textarea brief-area" id="t-brief" placeholder="${esc(briefPlaceholder)}">${esc(t.brief)}</textarea>
      </div>

      <div class="form-section">
        <div class="sec-label"><span>引用素材（可多选）</span><a href="#/library" class="hint" style="text-decoration:none">管理素材 →</a></div>
        <div class="mat-pick">${matHtml}</div>
      </div>

      <div class="form-section">
        <div class="gen-row">
          <label class="hint">每个平台</label>
          <select class="select sm" id="t-count">
            ${[1, 2, 3].map((n) => `<option value="${n}" ${t.count === n ? 'selected' : ''}>${n}</option>`).join('')}
          </select>
          <span class="hint">条</span>
          <span class="spacer"></span>
          <span class="hint">${brand.language === 'en' ? 'English output' : '中文输出'}</span>
        </div>
        <button class="btn btn-primary btn-lg btn-block" id="t-generate" ${t.loading ? 'disabled' : ''}>
          ${t.loading ? '正在生成…' : '生成今日内容'}
        </button>
      </div>
    </section>

    <section class="results-col" id="t-results">
      ${t.error ? `<div class="error-box">${esc(t.error)}</div>` : ''}
      ${posts.length ? `<div class="results-tools"><span class="hint">今日已生成 ${posts.length} 条</span><span class="spacer"></span><button class="btn btn-ghost btn-sm" id="t-batch" type="button">批量出图</button></div>` : ''}
      ${todayPlanHtml(state.todayPlan)}
      ${
        plan
          ? `<div class="plan-banner">
              <div class="plan-label">今日规划</div>
              <div class="plan-text">${esc(plan)}</div>
              ${timesHtml ? `<div class="plan-times">${timesHtml}</div>` : ''}
            </div>`
          : ''
      }
      ${
        posts.length
          ? posts.map(postCardHtml).join('')
          : t.loading
            ? `<div class="empty"><div class="empty-title">正在生成今日内容…</div><div>通常需要 10-40 秒</div></div>`
            : `<div class="empty">
                <div class="empty-ic">✎</div>
                <div class="empty-title">今天还没有内容</div>
                <div>在左侧写下今天做了什么，选好平台，点击「生成今日内容」。</div>
              </div>`
      }
    </section>
  </div>`;

  bindTodayEvents(main);
  bindPostCards(main.querySelector('#t-results'), state.todayPosts);
  enhanceSelects(main);
  if (state.pendingAutoGenerate) {
    state.pendingAutoGenerate = false;
    generateToday();
  }
}

function bindTodayEvents(main) {
  const t = state.today;

  main.querySelectorAll('.brand-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.brand;
      if (id === t.brandId) return;
      t.brandId = id;
      const b = state.brands.find((x) => x.id === id);
      t.platforms = [...(b?.platforms || [])];
      t.plan = '';
      t.bestTimes = {};
      t.error = '';
      t.itemIds.clear();
      loadBrief();
      render();
    });
  });

  main.querySelector('#t-platforms').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    const id = chip.dataset.plat;
    if (t.platforms.includes(id)) t.platforms = t.platforms.filter((x) => x !== id);
    else t.platforms.push(id);
    chip.classList.toggle('active');
  });

  main.querySelector('#t-date').addEventListener('change', (e) => {
    t.date = e.target.value || localDate();
    t.plan = '';
    t.bestTimes = {};
    t.error = '';
    loadBrief();
    render();
  });

  main.querySelector('#t-brief').addEventListener('input', (e) => saveBrief(e.target.value));

  main.querySelector('.mat-pick').addEventListener('change', (e) => {
    const cb = e.target.closest('input[data-item]');
    if (!cb) return;
    const id = Number(cb.dataset.item);
    if (cb.checked) t.itemIds.add(id);
    else t.itemIds.delete(id);
  });

  main.querySelector('#t-count').addEventListener('change', (e) => {
    t.count = Number(e.target.value) || 1;
  });

  main.querySelector('#t-generate').addEventListener('click', generateToday);

  main.querySelectorAll('[data-plan-use]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pl = (state.todayPlan || []).find((x) => x.id === Number(btn.dataset.planUse));
      if (!pl) return;
      const brand = state.brands.find((b) => b.id === t.brandId);
      t.platforms = [pl.platform];
      t.brief = planBriefText(pl, brand);
      saveBrief(t.brief);
      t.plan = '';
      t.error = '';
      render();
      toast('已采用今日计划，可补充细节后生成');
    });
  });

  const tBatch = main.querySelector('#t-batch');
  if (tBatch) tBatch.addEventListener('click', () => openBatchModal(state.todayPosts, () => render()));
}

async function generateToday() {
  const t = state.today;
  if (t.loading) return;
  if (!t.platforms.length) {
    toast('请至少选择一个平台', 'err');
    return;
  }
  t.loading = true;
  t.error = '';
  render();
  try {
    const res = await api('/api/generate', {
      method: 'POST',
      body: {
        date: t.date,
        brandId: t.brandId,
        brief: t.brief,
        itemIds: [...t.itemIds],
        platforms: t.platforms,
        countPerPlatform: t.count
      }
    });
    t.plan = res.plan_summary || '';
    t.bestTimes = res.best_times || {};
    t.itemIds.clear();
    t.loading = false;
    toast(res.source === 'template' ? '未配置 AI，已生成离线模板草稿' : `已生成 ${res.posts.length} 条内容`);
    render();
  } catch (e) {
    t.loading = false;
    t.error = e.message;
    toast(e.message, 'err');
    render();
  }
}

/* ---------------- 内容计划（按月展示，按周生成建议） ---------------- */

const DEFAULT_FREQ = { xiaohongshu: 5, instagram: 3, x: 5, tiktok: 3 };
const PLAN_SOURCES = { ai: 'AI', topic: '选题库', template: '模板', manual: '手动' };
const planState = {
  month: null, // YYYY-MM
  brandId: null,
  plans: [],
  gridDates: [],
  generating: false,
  genStart: null, // 生成起始日期 YYYY-MM-DD
  genWeeks: 1
};

function getBrandFreq(brand) {
  const freq = {};
  for (const p of brand.platforms || []) {
    const v = brand.weeklyFreq && typeof brand.weeklyFreq[p] === 'number' ? brand.weeklyFreq[p] : DEFAULT_FREQ[p] ?? 3;
    freq[p] = Math.max(0, Math.min(7, Math.round(v)));
  }
  return freq;
}
function monthLabelOf(ym) {
  const [y, m] = String(ym || '').split('-').map(Number);
  return `${y}年${m}月`;
}
function planWeekRangeText(weekStart) {
  return `${weekStart.slice(5)} ~ ${addDaysStr(weekStart, 6).slice(5)}`;
}
function addMonthsStr(ym, delta) {
  const [y, m] = String(ym || '').split('-').map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}
function monthGridOf(ym) {
  const [y, m] = String(ym || '').split('-').map(Number);
  const first = `${ym}-01`;
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const last = `${ym}-${String(lastDay).padStart(2, '0')}`;
  const start = weekStartOf(first);
  const end = addDaysStr(weekStartOf(last), 6);
  const dates = [];
  for (let d = start; d <= end; d = addDaysStr(d, 1)) dates.push(d);
  return { start, end, dates };
}
function planCardHtml(pl) {
  return `<article class="plan-card" draggable="true" data-id="${pl.id}">
    <div class="pc-top">
      <span class="badge plat-${pl.platform}">${platformLabel(pl.platform)}</span>
      <span class="pc-src">${esc(PLAN_SOURCES[pl.source] || pl.source || '')}</span>
    </div>
    ${pl.pillar ? `<div class="pc-pillar">${esc(pl.pillar)}</div>` : ''}
    <div class="pc-topic">${esc(pl.topic || '(未填写选题)')}</div>
    ${pl.angle ? `<div class="pc-angle">${esc(pl.angle)}</div>` : ''}
    <div class="pc-foot">
      <button class="btn btn-soft btn-xs" type="button" data-act="go">去创作</button>
      <button class="btn btn-ghost btn-xs" type="button" data-act="edit">编辑</button>
      <button class="btn btn-ghost btn-xs" type="button" data-act="del">删除</button>
    </div>
  </article>`;
}

async function viewPlan(main) {
  const brand = state.brands.find((b) => b.id === planState.brandId) || state.brands[0];
  if (!brand) return;
  planState.brandId = brand.id;
  const today = localDate();
  if (!planState.month) planState.month = today.slice(0, 7);
  if (!planState.genStart) planState.genStart = today;
  const { start, end, dates } = monthGridOf(planState.month);
  const { plans } = await api(`/api/plan?from=${start}&to=${end}&brand=${encodeURIComponent(brand.id)}`);
  planState.plans = plans;
  planState.gridDates = dates;
  const isCurrentMonth = planState.month === today.slice(0, 7);
  const freq = getBrandFreq(brand);
  const total = Object.values(freq).reduce((a, b) => a + b, 0);
  const monthCount = plans.filter((p) => String(p.date || '').startsWith(planState.month)).length;
  const addDefaultDate = today.startsWith(planState.month) ? today : `${planState.month}-01`;

  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>内容计划</h1>
      <p class="sub">按月查看，每周日到周六为一个规划周期；AI 按周生成建议，可调整生成时长（默认 1 周），卡片可拖动换天、随时编辑增删。</p>
    </div>
    <div class="week-nav">
      <button class="btn btn-ghost btn-sm" id="pl-prev" type="button" aria-label="上一月">‹ 上一月</button>
      <span class="week-label mono">${esc(monthLabelOf(planState.month))}${isCurrentMonth ? ' · 本月' : ''}</span>
      <button class="btn btn-ghost btn-sm" id="pl-next" type="button" aria-label="下一月">下一月 ›</button>
      ${!isCurrentMonth ? '<button class="btn btn-soft btn-sm" id="pl-today" type="button">回到本月</button>' : ''}
    </div>
  </div>
  <div class="plan-top card">
    <div class="tabs plan-tabs" id="pl-brands">
      ${state.brands.map((b) => `<button class="tab ${b.id === brand.id ? 'active' : ''}" data-brand="${b.id}" type="button">${esc(b.name)}</button>`).join('')}
    </div>
    <div class="freq-row" id="pl-freq">
      <span class="freq-label">每周条数</span>
      ${Object.keys(freq)
        .map(
          (p) =>
            `<label class="freq-item"><span class="badge plat-${p}">${platformLabel(p)}</span><input class="input sm freq-input" type="number" min="0" max="7" step="1" data-plat="${p}" value="${freq[p]}" aria-label="${platformLabel(p)} 每周条数"></label>`
        )
        .join('')}
      <span class="hint" id="pl-freq-total">合计 ${total} 条 / 周</span>
    </div>
    <div class="plan-actions">
      <div class="plan-gen-controls">
        <span class="freq-label">AI 生成建议</span>
        <label class="hint" for="pl-gen-start">从</label>
        <input class="input sm" type="date" id="pl-gen-start" value="${esc(planState.genStart)}" aria-label="生成起始日期">
        <label class="hint" for="pl-gen-weeks">起，连续</label>
        <input class="input sm freq-input" type="number" id="pl-gen-weeks" min="1" max="12" step="1" value="${esc(planState.genWeeks)}" aria-label="生成时长（周）">
        <span class="hint">周</span>
      </div>
      <button class="btn btn-ghost" id="pl-add" type="button">＋ 添加一条</button>
      <a class="btn btn-ghost" href="#/library" style="text-decoration:none">选题库 / 素材库</a>
      <span class="hint">${monthCount ? `本月已有 ${monthCount} 条计划` : '本月还没有计划，可设置起始日期和生成周数后生成'}</span>
      <button class="btn btn-primary plan-gen-btn" id="pl-generate" type="button" ${planState.generating ? 'disabled' : ''}>${planState.generating ? '正在生成计划…' : 'AI 生成计划'}</button>
    </div>
  </div>
  <div class="month-scroll">
    <div class="month-inner">
      <div class="month-weekdays">${WEEKDAY_NAMES.map((d) => `<div>${d}</div>`).join('')}</div>
      <div class="week-grid month-grid" id="pl-grid">
        ${dates
          .map((d) => {
            const list = plans.filter((p) => p.date === d);
            const isToday = d === today;
            const isOther = d.slice(0, 7) !== planState.month;
            const dayNum = Number(d.slice(8));
            const dayLabel = isOther ? `${Number(d.slice(5, 7))}/${dayNum}` : `${dayNum}日`;
            return `<div class="day-col month-cell ${isToday ? 'is-today' : ''} ${isOther ? 'is-other' : ''}" data-date="${d}">
            <div class="day-head">
              <span class="day-name">${dayLabel}${isToday ? ' · 今天' : ''}</span>
              <span class="day-right"><button class="day-add" type="button" data-add-day="${d}" aria-label="在这一天添加计划">＋</button></span>
            </div>
            <div class="day-list">
              ${list.length ? list.map(planCardHtml).join('') : '<div class="day-empty">拖到这里</div>'}
            </div>
          </div>`;
          })
          .join('')}
      </div>
    </div>
  </div>`;

  bindPlanEvents(main, brand, addDefaultDate);
}

function bindPlanEvents(main, brand, addDefaultDate) {
  const goMonth = (delta) => {
    planState.month = addMonthsStr(planState.month, delta);
    const t = localDate();
    planState.genStart = t.slice(0, 7) === planState.month ? t : `${planState.month}-01`;
    render();
  };
  main.querySelector('#pl-prev').addEventListener('click', () => goMonth(-1));
  main.querySelector('#pl-next').addEventListener('click', () => goMonth(1));
  const todayBtn = main.querySelector('#pl-today');
  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      const t = localDate();
      planState.month = t.slice(0, 7);
      planState.genStart = t;
      render();
    });
  }
  main.querySelectorAll('#pl-brands .tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      planState.brandId = tab.dataset.brand;
      render();
    });
  });

  // 每周条数：修改即保存到品牌人设
  main.querySelectorAll('#pl-freq .freq-input').forEach((input) => {
    input.addEventListener('change', async () => {
      let v = Number(input.value);
      if (!Number.isFinite(v)) v = 0;
      v = Math.max(0, Math.min(7, Math.round(v)));
      input.value = v;
      const freq = {};
      main.querySelectorAll('#pl-freq .freq-input').forEach((el) => {
        freq[el.dataset.plat] = Math.max(0, Math.min(7, Math.round(Number(el.value) || 0)));
      });
      const total = Object.values(freq).reduce((a, b) => a + b, 0);
      const totalEl = main.querySelector('#pl-freq-total');
      if (totalEl) totalEl.textContent = `合计 ${total} 条 / 周`;
      try {
        const { brand: updated } = await api(`/api/brands/${brand.id}`, { method: 'PUT', body: { weeklyFreq: freq } });
        const idx = state.brands.findIndex((x) => x.id === updated.id);
        if (idx >= 0) state.brands[idx] = updated;
        toast('每周条数已保存');
      } catch (e) {
        toast(e.message, 'err');
      }
    });
  });

  // 生成起始日期 / 生成时长（周）
  const genStartEl = main.querySelector('#pl-gen-start');
  const genWeeksEl = main.querySelector('#pl-gen-weeks');
  if (genStartEl) {
    genStartEl.addEventListener('change', () => {
      planState.genStart = genStartEl.value || localDate();
    });
  }
  if (genWeeksEl) {
    genWeeksEl.addEventListener('change', () => {
      let w = Math.round(Number(genWeeksEl.value) || 1);
      w = Math.max(1, Math.min(12, w));
      planState.genWeeks = w;
      genWeeksEl.value = w;
    });
  }

  main.querySelector('#pl-generate').addEventListener('click', async () => {
    if (planState.generating) return;
    if (genStartEl && genStartEl.value) planState.genStart = genStartEl.value;
    if (genWeeksEl) {
      let w = Math.round(Number(genWeeksEl.value) || 1);
      w = Math.max(1, Math.min(12, w));
      planState.genWeeks = w;
      genWeeksEl.value = w;
    }
    if (!planState.genStart) planState.genStart = localDate();
    planState.generating = true;
    render();
    try {
      const res = await api('/api/plan/generate', {
        method: 'POST',
        body: { brandId: brand.id, weekStart: planState.genStart, weeks: planState.genWeeks }
      });
      planState.plans = res.plans || [];
      planState.generating = false;
      if (res.weekStart) {
        planState.genStart = res.weekStart;
        planState.month = res.weekStart.slice(0, 7);
      }
      const weeks = res.weeks || 1;
      toast(res.source === 'template' ? `未配置 AI，已生成 ${weeks} 周模板计划` : `已生成 ${weeks} 周计划，共 ${planState.plans.length} 条`);
      render();
    } catch (e) {
      planState.generating = false;
      toast(e.message, 'err');
      render();
    }
  });

  main.querySelector('#pl-add').addEventListener('click', () => openPlanEditModal(null, brand, addDefaultDate || localDate()));

  main.querySelectorAll('[data-add-day]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openPlanEditModal(null, brand, btn.dataset.addDay);
    });
  });

  const grid = main.querySelector('#pl-grid');

  grid.addEventListener('click', async (e) => {
    const actBtn = e.target.closest('[data-act]');
    if (!actBtn) return;
    const card = actBtn.closest('.plan-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    const pl = planState.plans.find((x) => x.id === id);
    if (!pl) return;
    const act = actBtn.dataset.act;
    if (act === 'go') {
      usePlanForToday(pl);
    } else if (act === 'edit') {
      openPlanEditModal(pl, brand, pl.date);
    } else if (act === 'del') {
      if (!confirm('确定删除这条计划吗？')) return;
      try {
        await api(`/api/plan/${id}`, { method: 'DELETE' });
        planState.plans = planState.plans.filter((x) => x.id !== id);
        toast('已删除');
        render();
      } catch (err) {
        toast(err.message, 'err');
      }
    }
  });

  // 拖动卡片到另一天
  let dragId = null;
  grid.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.plan-card');
    if (!card) return;
    dragId = Number(card.dataset.id);
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', String(dragId));
    } catch {}
  });
  grid.addEventListener('dragend', (e) => {
    const card = e.target.closest('.plan-card');
    if (card) card.classList.remove('dragging');
    grid.querySelectorAll('.day-col.drag-over').forEach((c) => c.classList.remove('drag-over'));
  });
  grid.addEventListener('dragover', (e) => {
    const col = e.target.closest('.day-col');
    if (!col || dragId == null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    grid.querySelectorAll('.day-col.drag-over').forEach((c) => c.classList.toggle('drag-over', c === col));
  });
  grid.addEventListener('drop', async (e) => {
    const col = e.target.closest('.day-col');
    if (!col || dragId == null) return;
    e.preventDefault();
    const id = dragId;
    dragId = null;
    const date = col.dataset.date;
    const pl = planState.plans.find((x) => x.id === id);
    if (!pl || pl.date === date) return;
    try {
      const { plan: updated } = await api(`/api/plan/${id}`, { method: 'PUT', body: { date } });
      Object.assign(pl, updated);
      toast(`已移到 ${weekdayOf(date)} ${date.slice(5)}`);
      render();
    } catch (err) {
      toast(err.message, 'err');
    }
  });
}

function openPlanEditModal(plan, brand, defaultDate) {
  const isNew = !plan;
  const pillars = brand.pillars || [];
  const cur = plan || {
    date: defaultDate || localDate(),
    platform: (brand.platforms || [])[0] || 'xiaohongshu',
    pillar: pillars[0]?.name || '',
    topic: '',
    angle: ''
  };
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:560px">
      <div class="modal-head"><h2>${isNew ? '添加计划' : '编辑计划'} <span class="badge blue">${esc(brandShort(brand.id))}</span></h2><button class="modal-close" type="button">✕</button></div>
      <div class="modal-form">
        <div class="form-grid">
          <div class="field"><label>日期</label><input class="input" type="date" id="pm-date" value="${esc(cur.date)}"></div>
          <div class="field"><label>平台</label>
            <select class="select" id="pm-platform">
              ${Object.keys(PLATFORMS).map((k) => `<option value="${k}" ${cur.platform === k ? 'selected' : ''}>${PLATFORMS[k].label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field"><label>内容栏目</label>
          <select class="select" id="pm-pillar">
            <option value="">（不指定）</option>
            ${pillars.map((p) => `<option value="${esc(p.name)}" ${cur.pillar === p.name ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>选题标题</label><input class="input" id="pm-topic" value="${esc(cur.topic || '')}" placeholder="这条内容讲什么"></div>
        <div class="field"><label>切入角度 / 要点</label><textarea class="textarea" id="pm-angle" rows="3" placeholder="从什么角度切入，核心要点是什么">${esc(cur.angle || '')}</textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close type="button">取消</button>
          <button class="btn btn-primary" id="pm-save" type="button">保存</button>
        </div>
      </div>
    </div>
  </div>`);
  enhanceSelects(backdrop);
  backdrop.querySelector('#pm-save').addEventListener('click', async () => {
    const body = {
      date: backdrop.querySelector('#pm-date').value,
      platform: backdrop.querySelector('#pm-platform').value,
      pillar: backdrop.querySelector('#pm-pillar').value,
      topic: backdrop.querySelector('#pm-topic').value.trim(),
      angle: backdrop.querySelector('#pm-angle').value.trim()
    };
    if (!body.date) {
      toast('请选择日期', 'err');
      return;
    }
    if (!body.topic) {
      toast('请填写选题标题', 'err');
      return;
    }
    try {
      if (isNew) await api('/api/plan', { method: 'POST', body: { ...body, brand: brand.id } });
      else await api(`/api/plan/${plan.id}`, { method: 'PUT', body });
      closeModal();
      toast(isNew ? '已添加计划' : '计划已更新');
      planState.month = String(body.date || '').slice(0, 7) || planState.month;
      render();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

function usePlanForToday(pl) {
  const t = state.today;
  if (!t) return;
  const brand = state.brands.find((b) => b.id === pl.brand);
  t.date = pl.date;
  t.brandId = pl.brand;
  t.platforms = [pl.platform];
  t.brief = planBriefText(pl, brand);
  saveBrief(t.brief);
  t.plan = '';
  t.bestTimes = {};
  t.error = '';
  t.itemIds = new Set();
  if (location.hash === '#/today') render();
  else location.hash = '#/today';
}

/* ---------------- 快速记录（手机端优先） ---------------- */

const quickState = { type: 'idea', brand: 'all', photos: [], saving: false };

function quickRecentHtml(it) {
  const title = it.title || (it.content || '').slice(0, 30) || TYPES[it.type] || '记录';
  const snip = it.title && it.content ? it.content.slice(0, 48) : '';
  return `<div class="quick-recent-row">
    ${it.image ? `<img src="${esc(it.image)}" alt="">` : `<span style="font-size:20px">${TYPE_ICONS[it.type] || '📝'}</span>`}
    <div style="min-width:0;flex:1">
      <div style="font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(title)}</div>
      <div class="hint">${esc(snip || TYPES[it.type] || '')} · ${fmtDateTime(it.created_at)}</div>
    </div>
  </div>`;
}

async function viewQuick(main) {
  const { items } = await api('/api/items');
  const recent = items.slice(0, 6);
  main.innerHTML = `
  <div class="quick-wrap">
    <div class="page-head" style="margin-bottom:0">
      <div>
        <h1>快速记录</h1>
        <p class="sub">手机上随手记下想法、照片和素材，回到电脑「今日产出」就能直接引用。</p>
      </div>
    </div>
    <section class="card quick-card">
      <div class="form-section">
        <div class="sec-label">类型</div>
        <div class="chips" id="q-type">
          ${Object.entries(TYPES)
            .filter(([k]) => k !== 'link')
            .map(
              ([k, v]) =>
                `<button type="button" class="chip ${quickState.type === k ? 'active' : ''}" data-type="${k}">${TYPE_ICONS[k]} ${v}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="form-section">
        <div class="sec-label">归属</div>
        <div class="chips" id="q-brand">
          <button type="button" class="chip ${quickState.brand === 'all' ? 'active' : ''}" data-brand="all">通用</button>
          ${state.brands
            .map(
              (b) =>
                `<button type="button" class="chip ${quickState.brand === b.id ? 'active' : ''}" data-brand="${b.id}">${esc(
                  b.name.split(' · ')[0]
                )}</button>`
            )
            .join('')}
        </div>
      </div>
      <div class="field"><label>内容</label><textarea class="textarea quick-textarea" id="q-content" placeholder="想到什么就写什么：一句话、一段经历、一个客户故事…"></textarea></div>
      <div class="field"><label>标题（可选）</label><input class="input" id="q-title" placeholder="一句话概括"></div>
      <div class="field">
        <label>照片（可多选）</label>
        <label class="photo-btn">📷 拍照或从相册选择<input type="file" id="q-photos" accept="image/*" multiple></label>
        <div class="photo-preview" id="q-preview"></div>
      </div>
      <div class="field"><label>标签</label><input class="input" id="q-tags" placeholder="#标签1 #标签2（空格分隔）"></div>
      <button class="btn btn-primary btn-lg btn-block" id="q-save" type="button">保存到素材库</button>
    </section>
    <section class="quick-recent">
      <div style="font-size:12.5px;color:var(--muted);font-weight:700">最近记录</div>
      <div id="q-recent" style="display:flex;flex-direction:column;gap:8px">
        ${recent.length ? recent.map(quickRecentHtml).join('') : '<div class="empty">还没有记录</div>'}
      </div>
    </section>
  </div>`;

  const $ = (sel) => main.querySelector(sel);
  const renderPreview = () => {
    $('#q-preview').innerHTML = quickState.photos
      .map(
        (src, i) =>
          `<div class="photo-thumb"><img src="${src}" alt=""><button type="button" data-rm="${i}" aria-label="移除照片">✕</button></div>`
      )
      .join('');
  };
  renderPreview();

  $('#q-type').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    quickState.type = chip.dataset.type;
    main.querySelectorAll('#q-type .chip').forEach((c) => c.classList.toggle('active', c === chip));
  });
  $('#q-brand').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    quickState.brand = chip.dataset.brand;
    main.querySelectorAll('#q-brand .chip').forEach((c) => c.classList.toggle('active', c === chip));
  });
  $('#q-preview').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-rm]');
    if (!btn) return;
    quickState.photos.splice(Number(btn.dataset.rm), 1);
    renderPreview();
  });
  $('#q-photos').addEventListener('change', (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    for (const file of files) {
      if (quickState.photos.length >= 12) {
        toast('一次最多添加 12 张照片', 'err');
        break;
      }
      if (file.size > 12 * 1024 * 1024) {
        toast('图片太大了，请选择 12MB 以内的图片', 'err');
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        quickState.photos.push(reader.result);
        renderPreview();
      };
      reader.readAsDataURL(file);
    }
  });

  $('#q-save').addEventListener('click', async () => {
    if (quickState.saving) return;
    const content = $('#q-content').value.trim();
    const title = $('#q-title').value.trim();
    const tags = parseHashtags($('#q-tags').value);
    const photos = [...quickState.photos];
    if (!content && !title && !photos.length) {
      toast('写点内容或选一张照片再保存', 'err');
      return;
    }
    quickState.saving = true;
    const btn = $('#q-save');
    btn.disabled = true;
    btn.textContent = '保存中…';
    try {
      if (photos.length) {
        for (let i = 0; i < photos.length; i++) {
          await api('/api/items', {
            method: 'POST',
            body: {
              type: 'image',
              brand: quickState.brand,
              title: i === 0 ? title : title ? `${title}（${i + 1}）` : '',
              content: i === 0 ? content : '',
              image: photos[i],
              tags
            }
          });
        }
      } else {
        await api('/api/items', {
          method: 'POST',
          body: { type: quickState.type, brand: quickState.brand, title, content, tags }
        });
      }
      quickState.photos = [];
      $('#q-content').value = '';
      $('#q-title').value = '';
      $('#q-tags').value = '';
      renderPreview();
      toast(photos.length ? `已保存 ${photos.length} 张照片到素材库` : '已保存到素材库');
      const { items } = await api('/api/items');
      const recent = items.slice(0, 6);
      $('#q-recent').innerHTML = recent.length ? recent.map(quickRecentHtml).join('') : '<div class="empty">还没有记录</div>';
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      quickState.saving = false;
      btn.disabled = false;
      btn.textContent = '保存到素材库';
    }
  });
}

/* ---------------- 素材库 ---------------- */

const libState = { q: '', brand: '', type: '' };

async function viewLibrary(main) {
  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>素材库</h1>
      <p class="sub">想法、资料、链接、图片都放这里；生成内容时可以直接勾选引用。</p>
    </div>
    <button class="btn btn-primary" id="lib-add">＋ 添加素材</button>
  </div>
  <div class="toolbar">
    <input class="input" id="lib-q" placeholder="搜索标题、内容、标签…" value="${esc(libState.q)}">
    <select class="select" id="lib-brand">
      <option value="">全部品牌</option>
      ${state.brands.map((b) => `<option value="${b.id}" ${libState.brand === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
      <option value="all" ${libState.brand === 'all' ? 'selected' : ''}>通用</option>
    </select>
    <select class="select" id="lib-type">
      <option value="">全部类型</option>
      ${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${libState.type === k ? 'selected' : ''}>${v}</option>`).join('')}
    </select>
    <span class="spacer"></span>
    <span class="hint" id="lib-count"></span>
  </div>
  <div id="lib-grid"></div>`;

  let qTimer = null;
  main.querySelector('#lib-q').addEventListener('input', (e) => {
    libState.q = e.target.value.trim();
    clearTimeout(qTimer);
    qTimer = setTimeout(refreshLibrary, 280);
  });
  main.querySelector('#lib-brand').addEventListener('change', (e) => {
    libState.brand = e.target.value;
    refreshLibrary();
  });
  main.querySelector('#lib-type').addEventListener('change', (e) => {
    libState.type = e.target.value;
    refreshLibrary();
  });
  main.querySelector('#lib-add').addEventListener('click', openItemModal);
  enhanceSelects(main);
  await refreshLibrary();
}

async function refreshLibrary() {
  const params = new URLSearchParams();
  if (libState.q) params.set('q', libState.q);
  if (libState.brand) params.set('brand', libState.brand);
  if (libState.type) params.set('type', libState.type);
  const { items } = await api('/api/items?' + params.toString());
  state.items = items;
  const grid = document.getElementById('lib-grid');
  const count = document.getElementById('lib-count');
  if (!grid) return;
  if (count) count.textContent = `共 ${items.length} 条`;
  if (!items.length) {
    grid.innerHTML = `<div class="empty"><div class="empty-ic">▤</div><div class="empty-title">还没有素材</div><div>点击右上角「添加素材」，把想法、资料、图片存进来。</div></div>`;
    return;
  }
  grid.innerHTML = `<div class="items-grid">${items.map(itemCardHtml).join('')}</div>`;
  grid.querySelectorAll('.item-card').forEach((card) => {
    const id = Number(card.dataset.id);
    card.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const it = state.items.find((x) => x.id === id);
      if (!it) return;
      if (btn.dataset.act === 'used') {
        try {
          await api(`/api/items/${id}`, { method: 'PUT', body: { used: !it.used } });
          await refreshLibrary();
        } catch (err) {
          toast(err.message, 'err');
        }
      } else if (btn.dataset.act === 'del') {
        if (!confirm('确定删除这条素材吗？')) return;
        try {
          await api(`/api/items/${id}`, { method: 'DELETE' });
          await refreshLibrary();
          toast('已删除');
        } catch (err) {
          toast(err.message, 'err');
        }
      }
    });
  });
}

function itemCardHtml(it) {
  return `<article class="item-card card ${it.used ? 'used' : ''}" data-id="${it.id}">
    <div class="item-media">${it.image ? `<img src="${esc(it.image)}" alt="">` : TYPE_ICONS[it.type] || '📝'}</div>
    <div class="item-body">
      <div class="item-top">
        <span class="badge">${TYPES[it.type] || it.type}</span>
        <span class="badge blue">${esc(brandShort(it.brand))}</span>
        ${it.used ? '<span class="badge green">已使用</span>' : ''}
      </div>
      <h3>${esc(it.title || (it.content || '').slice(0, 28) || TYPES[it.type])}</h3>
      ${it.content ? `<p class="item-content">${esc(it.content)}</p>` : ''}
      ${it.url ? `<a class="item-link" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.url)}</a>` : ''}
      ${
        (it.tags || []).length
          ? `<div class="item-tags">${it.tags.map((t) => `<span class="item-tag">#${esc(t)}</span>`).join('')}</div>`
          : ''
      }
      <div class="item-foot">
        <span class="item-date">${fmtDateTime(it.created_at)}</span>
        <span class="spacer"></span>
        <button class="btn btn-ghost btn-sm" data-act="used">${it.used ? '标为未用' : '标为已用'}</button>
        <button class="btn btn-danger btn-sm" data-act="del">删除</button>
      </div>
    </div>
  </article>`;
}

function openItemModal() {
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal">
      <div class="modal-head"><h2>添加素材</h2><button class="modal-close">✕</button></div>
      <div class="modal-form">
        <div class="form-grid">
          <div class="field"><label>类型</label>
            <select class="select" id="mi-type">
              ${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>归属品牌</label>
            <select class="select" id="mi-brand">
              <option value="all">通用（两个品牌都可用）</option>
              ${state.brands.map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field"><label>标题</label><input class="input" id="mi-title" placeholder="一句话概括"></div>
        <div class="field"><label>内容</label><textarea class="textarea" id="mi-content" rows="5" placeholder="想法、资料、经历细节…"></textarea></div>
        <div class="field"><label>链接（可选）</label><input class="input" id="mi-url" placeholder="https://"></div>
        <div class="field"><label>图片（可选）</label><input class="input" type="file" id="mi-image" accept="image/*"><div id="mi-preview"></div></div>
        <div class="field"><label>标签（# 开头，空格分隔）</label><input class="input" id="mi-tags" placeholder="#独立站 #客户案例"></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>取消</button>
          <button class="btn btn-primary" id="mi-save">保存</button>
        </div>
      </div>
    </div>
  </div>`);

  const $ = (sel) => backdrop.querySelector(sel);
  enhanceSelects(backdrop);
  $('#mi-tags').addEventListener('change', (e) => {
    e.target.value = formatHashtags(parseHashtags(e.target.value));
  });
  let imgData = '';
  $('#mi-image').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      toast('图片太大了，请选择 12MB 以内的图片', 'err');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      imgData = reader.result;
      $('#mi-preview').innerHTML = `<img class="img-preview" src="${imgData}" alt="">`;
    };
    reader.readAsDataURL(file);
  });

  $('#mi-save').addEventListener('click', async () => {
    const body = {
      type: $('#mi-type').value,
      brand: $('#mi-brand').value,
      title: $('#mi-title').value.trim(),
      content: $('#mi-content').value.trim(),
      url: $('#mi-url').value.trim(),
      image: imgData,
      tags: $('#mi-tags').value
    };
    if (!body.title && !body.content && !body.url && !body.image) {
      toast('至少填写标题、内容、链接或图片中的一项', 'err');
      return;
    }
    try {
      await api('/api/items', { method: 'POST', body });
      closeModal();
      toast('已添加到素材库');
      refreshLibrary();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

/* ---------------- 内容日历 ---------------- */

const calState = { brand: '', status: '', platform: '' };

async function viewCalendar(main) {
  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>内容日历</h1>
      <p class="sub">按日期查看已生成的内容，标记状态、记录数据，找到更有效的选题。</p>
    </div>
  </div>
  <div class="cal-toolbar">
    <select class="select sm" id="cal-brand">
      <option value="">全部品牌</option>
      ${state.brands.map((b) => `<option value="${b.id}" ${calState.brand === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}
    </select>
    <select class="select sm" id="cal-platform">
      <option value="">全部平台</option>
      ${Object.entries(PLATFORMS).map(([k, p]) => `<option value="${k}" ${calState.platform === k ? 'selected' : ''}>${p.label}</option>`).join('')}
    </select>
    <select class="select sm" id="cal-status">
      <option value="">全部状态</option>
      ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${calState.status === k ? 'selected' : ''}>${v}</option>`).join('')}
    </select>
    <span class="spacer"></span>
    <span class="hint" id="cal-count"></span>
    <button class="btn btn-ghost btn-sm" id="cal-batch" type="button">批量出图</button>
  </div>
  <div id="cal-body"></div>`;

  ['brand', 'platform', 'status'].forEach((k) => {
    main.querySelector(`#cal-${k}`).addEventListener('change', (e) => {
      calState[k] = e.target.value;
      refreshCalendar();
    });
  });
  enhanceSelects(main);
  main.querySelector('#cal-batch').addEventListener('click', () => openBatchModal(state.allPosts, () => refreshCalendar()));
  await refreshCalendar();
}

async function refreshCalendar() {
  const params = new URLSearchParams();
  if (calState.brand) params.set('brand', calState.brand);
  if (calState.status) params.set('status', calState.status);
  if (calState.platform) params.set('platform', calState.platform);
  const { posts } = await api('/api/posts?' + params.toString());
  state.allPosts = posts;
  const body = document.getElementById('cal-body');
  const count = document.getElementById('cal-count');
  if (!body) return;
  if (count) count.textContent = `共 ${posts.length} 条`;

  if (!posts.length) {
    body.innerHTML = `<div class="empty"><div class="empty-ic">▦</div><div class="empty-title">还没有内容</div><div>去「今日产出」生成第一条内容吧。</div></div>`;
    return;
  }
  const groups = new Map();
  for (const p of posts) {
    if (!groups.has(p.date)) groups.set(p.date, []);
    groups.get(p.date).push(p);
  }
  const dates = [...groups.keys()].sort().reverse();
  body.innerHTML = dates
    .map((d) => {
      const list = groups.get(d);
      return `<div class="date-group">
        <div class="date-head"><h2>${esc(d)}</h2><span class="cnt">${list.length} 条</span></div>
        <div class="cal-list">${list.map(calRowHtml).join('')}</div>
      </div>`;
    })
    .join('');

  enhanceSelects(body);
  body.querySelectorAll('.cal-row').forEach((row) => {
    const id = Number(row.dataset.id);
    const findPost = () => state.allPosts.find((x) => x.id === id);
    row.querySelector('[data-field="status"]').addEventListener('change', async (e) => {
      const p = findPost();
      if (!p) return;
      try {
        const { post } = await api(`/api/posts/${id}`, { method: 'PUT', body: { status: e.target.value } });
        Object.assign(p, post);
        toast('状态已更新');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
    row.addEventListener('click', async (e) => {
      const actEl = e.target.closest('[data-act]');
      if (!actEl) return;
      const act = actEl.dataset.act;
      const p = findPost();
      if (!p) return;
      if (act === 'copy') {
        const tags = formatHashtags(p.hashtags || []);
        copyText([p.title, p.body, tags].filter(Boolean).join('\n\n'));
      } else if (act === 'lead') {
        openLeadModal(null, { source_platform: p.platform, source_post_id: p.id, source_content: p.title || '' });
      } else if (act === 'publish') {
        openPublishModal(p, () => refreshCalendar());
      } else if (act === 'edit') {
        openPostEditModal(p, () => refreshCalendar());
      } else if (act === 'del') {
        if (!confirm('确定删除这条内容吗？')) return;
        try {
          await api(`/api/posts/${id}`, { method: 'DELETE' });
          toast('已删除');
          refreshCalendar();
        } catch (err) {
          toast(err.message, 'err');
        }
      }
    });
  });
}

function calRowHtml(p) {
  const m = p.metrics || {};
  const mText = [
    m.views ? `曝光 ${m.views}` : '',
    m.likes ? `赞 ${m.likes}` : '',
    m.saves ? `藏 ${m.saves}` : '',
    m.comments ? `评 ${m.comments}` : '',
    m.dms ? `私信 ${m.dms}` : '',
    m.leads ? `咨询 ${m.leads}` : ''
  ]
    .filter(Boolean)
    .join(' · ');
  return `<div class="cal-row card" data-id="${p.id}">
    <span class="badge plat-${p.platform}">${platformLabel(p.platform)}</span>
    <div class="cal-main" data-act="edit">
      <div class="cal-title">${esc(p.title || '(无标题)')}</div>
      <div class="cal-preview">${esc((p.body || '').replace(/\s+/g, ' ').slice(0, 100))}</div>
      <div class="cal-meta">
        <span>${esc(brandShort(p.brand))}</span>
        ${mText ? `<span>· ${esc(mText)}</span>` : ''}
        ${p.image ? '<span class="badge green">已配图</span>' : ''}
      </div>
    </div>
    <div class="cal-actions">
      <select class="select sm status-select" data-field="status">
        ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${p.status === k ? 'selected' : ''}>${v}</option>`).join('')}
      </select>
      <button class="btn btn-soft btn-sm" data-act="copy">复制</button>
      <button class="btn btn-soft btn-sm" data-act="publish">发布</button>
      <button class="btn btn-ghost btn-sm" data-act="lead">记线索</button>
      <button class="btn btn-ghost btn-sm" data-act="edit">编辑</button>
      <button class="btn btn-danger btn-sm" data-act="del">删除</button>
    </div>
  </div>`;
}

function openPostEditModal(post, onSaved) {
  const it = post.image_text || {};
  const m = post.metrics || {};
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:760px">
      <div class="modal-head"><h2>编辑内容 <span class="badge plat-${post.platform}">${platformLabel(post.platform)}</span></h2><button class="modal-close">✕</button></div>
      <div class="modal-form">
        <div class="form-grid">
          <div class="field"><label>标题</label><input class="input" id="pe-title" value="${esc(post.title)}"></div>
          <div class="field"><label>状态</label>
            <select class="select" id="pe-status">
              ${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${post.status === k ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field"><label>正文</label><textarea class="textarea" id="pe-body" rows="10">${esc(post.body)}</textarea></div>
        <div class="field"><label>标签（# 开头，空格分隔）</label><input class="input" id="pe-tags" value="${esc(formatHashtags(post.hashtags || []))}"></div>
        <div class="form-grid">
          <div class="field field-eq"><label>卡片标题</label><input class="input" id="pe-imgtitle" value="${esc(it.title || '')}"></div>
          <div class="field field-eq"><label>配图建议</label><textarea class="textarea" id="pe-imgidea" rows="2">${esc(post.image_idea || '')}</textarea></div>
        </div>
        <div class="field"><label>卡片要点（每行一条）</label><textarea class="textarea" id="pe-imgpoints" rows="3">${esc((it.points || []).join('\n'))}</textarea></div>
        <div class="form-grid-3">
          <div class="field"><label>曝光</label><input class="input" id="pe-views" type="number" min="0" value="${esc(m.views ?? '')}"></div>
          <div class="field"><label>点赞</label><input class="input" id="pe-likes" type="number" min="0" value="${esc(m.likes ?? '')}"></div>
          <div class="field"><label>收藏</label><input class="input" id="pe-saves" type="number" min="0" value="${esc(m.saves ?? '')}"></div>
          <div class="field"><label>评论</label><input class="input" id="pe-comments" type="number" min="0" value="${esc(m.comments ?? '')}"></div>
          <div class="field"><label>私信</label><input class="input" id="pe-dms" type="number" min="0" value="${esc(m.dms ?? '')}"></div>
          <div class="field"><label>咨询 / 线索</label><input class="input" id="pe-leads" type="number" min="0" value="${esc(m.leads ?? '')}"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>取消</button>
          <button class="btn btn-primary" id="pe-save">保存</button>
        </div>
      </div>
    </div>
  </div>`);

  const val = (sel) => backdrop.querySelector(sel).value;
  enhanceSelects(backdrop);
  backdrop.querySelector('#pe-tags').addEventListener('change', (e) => {
    e.target.value = formatHashtags(parseHashtags(e.target.value));
  });
  backdrop.querySelector('#pe-save').addEventListener('click', async () => {
    try {
      const body = {
        title: val('#pe-title'),
        body: val('#pe-body'),
        status: val('#pe-status'),
        hashtags: parseHashtags(val('#pe-tags')),
        image_text: {
          title: val('#pe-imgtitle'),
          points: val('#pe-imgpoints')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
        },
        image_idea: val('#pe-imgidea'),
        metrics: {
          views: Number(val('#pe-views')) || 0,
          likes: Number(val('#pe-likes')) || 0,
          saves: Number(val('#pe-saves')) || 0,
          comments: Number(val('#pe-comments')) || 0,
          dms: Number(val('#pe-dms')) || 0,
          leads: Number(val('#pe-leads')) || 0
        }
      };
      const { post: updated } = await api(`/api/posts/${post.id}`, { method: 'PUT', body });
      Object.assign(post, updated);
      closeModal();
      toast('已保存');
      onSaved && onSaved(updated);
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

/* ---------------- 自动发布 ---------------- */

const PUBLISH_TIPS = {
  xiaohongshu: '手机端：小红书 App → 从相册选图 → 粘贴文案。电脑端：creator.xiaohongshu.com → 发布笔记 → 上传图文。',
  instagram: '手机端体验最好：Instagram App → 新建帖子 → 选图 → 粘贴文案；网页端 instagram.com 也支持上传。',
  x: '网页端 x.com/compose/post 或 App 发布；半自动模式在 280 字以内会用 intent 链接预填文字。',
  tiktok: 'TikTok App → 上传 → 选图/视频 → 粘贴文案；网页端 tiktok.com/tiktokstudio/upload。'
};

function composePostCopy(post) {
  return [post.title, post.body, formatHashtags(post.hashtags || [])].filter(Boolean).join('\n\n');
}

function composeTweetText(post) {
  const tags = formatHashtags(post.hashtags || []);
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

function publishPageUrl(post) {
  if (post.platform === 'xiaohongshu') return 'https://creator.xiaohongshu.com/publish/publish?source=official';
  if (post.platform === 'instagram') return 'https://www.instagram.com/';
  if (post.platform === 'tiktok') return 'https://www.tiktok.com/tiktokstudio/upload?from=upload';
  if (post.platform === 'x') {
    const text = composeTweetText(post);
    if (Array.from(text).length <= 280) return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(text);
    return 'https://x.com/compose/post';
  }
  return '#';
}

function openPublishModal(post, onDone) {
  const platform = post.platform;
  const brand = state.brands.find((b) => b.id === post.brand);
  const isX = platform === 'x';
  const autoAvailable = isX ? !!(state.settings && state.settings.hasXKeys) : true;
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:660px">
      <div class="modal-head"><h2>发布内容 <span class="badge plat-${platform}">${platformLabel(platform)}</span></h2><button class="modal-close" type="button">✕</button></div>
      <div class="modal-form">
        <div class="pub-head">
          <div class="pub-title">${esc(post.title || '(无标题)')}</div>
          <div class="hint">${esc(post.date)} · ${esc(brandShort(post.brand))} · 当前状态：${STATUS[post.status] || post.status}${post.image ? ' · 已配图' : ' · 未配图'}</div>
        </div>
        <div class="pub-section">
          <div class="pub-sec-title">全自动发布 <span class="badge">${isX ? 'X 官方 API' : '浏览器自动化 · 实验性'}</span></div>
          ${
            isX
              ? autoAvailable
                ? `<div class="hint">通过 X 官方 API 直接发布，支持文字${post.image ? ' + 配图' : ''}。</div>
                   <div><button class="btn btn-primary" id="pub-auto" type="button">通过 X API 发布</button></div>`
                : `<div class="hint">还没有配置 X API 凭证，配置后可以一键发布到 X。</div>
                   <div><a class="btn btn-soft" href="#/settings" data-close>去设置里填写 X 凭证 →</a></div>`
              : `<div class="hint">${platform === 'xiaohongshu' ? '自动打开本机 Chrome → 登录后自动上传配图、填写标题正文，并「暂存离开」到草稿箱。' : platform === 'instagram' ? '自动打开本机 Chrome → 登录后自动上传配图、填写文案并点击发布。' : '自动打开本机 Chrome → 登录后自动上传文件、填写文案并点击发布。'}首次使用需要在弹出的 Chrome 窗口里登录一次，之后会记住登录状态。</div>
                 ${post.image ? '' : `<div class="hint" style="color:var(--amber)">这条内容还没有配图，浏览器自动发布前请先生成配图。</div>`}
                 <div><button class="btn btn-primary" id="pub-auto" type="button">${platform === 'xiaohongshu' ? '打开浏览器 · 自动存草稿' : '打开浏览器 · 自动发布'}</button></div>`
          }
          <div id="pub-auto-result"></div>
        </div>
        <div class="pub-section">
          <div class="pub-sec-title">半自动发布 <span class="badge green">推荐 · 最稳妥</span></div>
          <div class="pub-steps">
            <div class="pub-step">
              <span class="pub-step-n mono">1</span>
              <div class="pub-step-main"><div class="pub-step-title">复制文案（标题 + 正文 + 标签）</div><button class="btn btn-soft btn-sm" id="pub-copy" type="button">复制文案</button></div>
            </div>
            <div class="pub-step">
              <span class="pub-step-n mono">2</span>
              <div class="pub-step-main"><div class="pub-step-title">保存配图</div>${
                post.image
                  ? `<a class="btn btn-soft btn-sm" href="${esc(post.image)}" download="sunhwa-${platform}-${post.id}.png" target="_blank" rel="noopener">下载配图</a>`
                  : `<button class="btn btn-soft btn-sm" id="pub-card" type="button">去生成配图</button>`
              }</div>
            </div>
            <div class="pub-step">
              <span class="pub-step-n mono">3</span>
              <div class="pub-step-main"><div class="pub-step-title">打开平台发布页，上传图片并粘贴文案</div><button class="btn btn-soft btn-sm" id="pub-open" type="button">打开 ${platformLabel(platform)} 发布页 ↗</button></div>
            </div>
          </div>
          <div class="pub-tip">${esc(PUBLISH_TIPS[platform] || '')}</div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close type="button">关闭</button>
          <button class="btn btn-primary" id="pub-done" type="button">已发布，标记为已发布</button>
        </div>
      </div>
    </div>
  </div>`);
  const $ = (sel) => backdrop.querySelector(sel);

  $('#pub-copy').addEventListener('click', () => copyText(composePostCopy(post)));
  $('#pub-open').addEventListener('click', () => {
    window.open(publishPageUrl(post), '_blank', 'noopener');
  });
  const cardBtn = $('#pub-card');
  if (cardBtn) {
    cardBtn.addEventListener('click', () => {
      closeModal();
      openCardModal(post, brand, (url) => {
        post.image = url;
        openPublishModal(post, onDone);
      });
    });
  }
  $('#pub-done').addEventListener('click', async () => {
    try {
      await api('/api/publish', { method: 'POST', body: { postId: post.id, mode: 'semi' } });
      post.status = 'published';
      closeModal();
      toast('已标记为已发布');
      onDone && onDone();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
  const autoBtn = $('#pub-auto');
  if (autoBtn) {
    autoBtn.addEventListener('click', async () => {
      if (autoBtn.disabled) return;
      const oldLabel = autoBtn.textContent;
      autoBtn.disabled = true;
      autoBtn.textContent = isX ? '正在发布…' : '正在打开浏览器…';
      const resEl = $('#pub-auto-result');
      resEl.innerHTML = `<div class="test-result">${isX ? '正在调用 X API 发布，请稍候…' : '正在启动 Chrome 并自动操作（可能需要 10-40 秒），请留意弹出的浏览器窗口…'}</div>`;
      try {
        const res = await api('/api/publish', { method: 'POST', body: { postId: post.id, mode: 'auto' } });
        const stepsHtml = (res.steps || []).length ? `<ul class="pub-log">${res.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '';
        if (res.ok) {
          post.status = 'published';
          resEl.innerHTML = `<div class="test-result ok">${esc(res.message || '发布成功')}${res.url ? ` <a href="${esc(res.url)}" target="_blank" rel="noopener">查看 →</a>` : ''}${stepsHtml}</div>`;
          autoBtn.textContent = '已发布';
          toast(isX ? '已发布到 X' : '自动发布已完成');
          onDone && onDone();
        } else {
          resEl.innerHTML = `<div class="test-result fail">${esc(res.message || '自动发布未完成')}${stepsHtml}</div>`;
          toast(res.message || '自动发布未完成', 'err');
          autoBtn.disabled = false;
          autoBtn.textContent = oldLabel;
        }
      } catch (e) {
        resEl.innerHTML = `<div class="test-result fail">${esc(e.message)}</div>`;
        autoBtn.disabled = false;
        autoBtn.textContent = oldLabel;
      }
    });
  }
}

/* ---------------- 热点雷达 ---------------- */

const HOT_CATEGORIES = {
  startup: '创业与搞钱',
  tech: '科技与 AI',
  life: '生活与女性成长'
};
const hotState = { data: null, category: 'all', refreshing: false, token: 0, timer: null, limit: 30 };
const HOT_PAGE_SIZE = 30;

function hotBrandFor(lang) {
  const want = lang === 'en' ? 'en' : 'zh';
  return state.brands.find((b) => (b.language === 'en' ? 'en' : 'zh') === want) || state.brands[0] || null;
}

async function viewHot(main) {
  const token = ++hotState.token;
  if (!hotState.data) {
    main.innerHTML = `<div class="page-head"><div><h1>热点雷达</h1><p class="sub">正在获取今日热点…</p></div></div>
      <div class="empty"><div class="empty-title">正在获取热点…</div><div>首次加载会抓取国内热搜和资讯，通常需要几秒钟</div></div>`;
    try {
      hotState.data = await api('/api/hot');
    } catch (e) {
      if (token !== hotState.token) return;
      main.innerHTML = `<div class="page-head"><div><h1>热点雷达</h1></div><button class="btn btn-primary" id="hot-retry" type="button">重新加载</button></div>
        <div class="error-box">加载热点失败：${esc(e.message)}</div>`;
      const retry = main.querySelector('#hot-retry');
      if (retry) retry.addEventListener('click', () => render());
      return;
    }
    if (token !== hotState.token) return;
  }
  renderHotView(main);
  scheduleHotAutoRefresh(token);
  // 再次进入页面时后台拉一次最新数据（服务端有缓存，很快）
  api('/api/hot')
    .then((fresh) => {
      if (token !== hotState.token || currentRoute() !== 'hot') return;
      hotState.data = fresh;
      renderHotView(main);
      scheduleHotAutoRefresh(token);
    })
    .catch(() => {});
}

function scheduleHotAutoRefresh(token, overrideDelay) {
  const data = hotState.data;
  if (!data) return;
  let delay = overrideDelay;
  if (delay == null) {
    if (!data.nextRefreshAt) return;
    delay = new Date(data.nextRefreshAt).getTime() - Date.now() + 4000;
    if (delay < 0) delay = 5000;
    if (delay > 35 * 60 * 1000) return;
  }
  clearTimeout(hotState.timer);
  hotState.timer = setTimeout(async () => {
    if (token !== hotState.token || currentRoute() !== 'hot') return;
    const prevFetched = hotState.data?.fetchedAt;
    try {
      const fresh = await api('/api/hot');
      if (token !== hotState.token || currentRoute() !== 'hot') return;
      if (fresh.fetchedAt === prevFetched) {
        // 服务端还在刷新，稍后再取
        scheduleHotAutoRefresh(token, 15000);
        return;
      }
      hotState.data = fresh;
      renderHotView(document.getElementById('main'));
      scheduleHotAutoRefresh(token);
    } catch {
      scheduleHotAutoRefresh(token, 60000);
    }
  }, delay);
}

function hotCardHtml(t, rank, showCat) {
  const catLabel = HOT_CATEGORIES[t.category] || t.category || '';
  return `<article class="hot-card card" data-id="${esc(t.id)}">
    <div class="hot-rank mono${rank <= 3 ? ' top' : ''}">${String(rank).padStart(2, '0')}</div>
    <div class="hot-main">
      ${t.url ? `<a class="hot-title" href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.title)}</a>` : `<div class="hot-title">${esc(t.title)}</div>`}
      ${t.summary ? `<div class="hot-summary">${esc(t.summary)}</div>` : ''}
      <div class="hot-meta-row">
        <span class="badge ${t.kind === 'hot' ? 'amber' : ''}">${esc(t.source)}</span>
        ${showCat && catLabel ? `<span class="hot-cat">${esc(catLabel)}</span>` : ''}
        ${t.heatText ? `<span class="hot-heat mono">${esc(t.heatText)}</span>` : ''}
      </div>
    </div>
    <div class="hot-actions">
      <button class="btn btn-primary btn-sm" type="button" data-act="gen">一键生成</button>
      <button class="btn btn-ghost btn-sm" type="button" data-act="save">存为选题</button>
    </div>
  </article>`;
}

function renderHotView(main) {
  const data = hotState.data;
  if (!data || !main) return;
  const topics = data.topics || [];
  const cats = data.categories || HOT_CATEGORIES;
  const cat = hotState.category;
  const list = cat === 'all' ? topics : topics.filter((t) => t.category === cat);
  const shown = list.slice(0, hotState.limit);
  const counts = { all: topics.length };
  for (const k of Object.keys(cats)) counts[k] = topics.filter((t) => t.category === k).length;
  const sources = data.sources || [];
  const okSources = sources.filter((s) => s.ok).length;

  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>热点雷达</h1>
      <p class="sub">实时抓取国内热搜与创业、科技、生活资讯。挑一个热点，一键生成内容。每 ${data.intervalMinutes || 30} 分钟自动更新。</p>
    </div>
    <button class="btn btn-primary" id="hot-refresh" type="button" ${hotState.refreshing ? 'disabled' : ''}>${hotState.refreshing ? '正在刷新…' : '↻ 刷新热点'}</button>
  </div>
  <div class="hot-meta">
    <span class="hint">上次更新 ${esc(fmtDateTime(data.fetchedAt))} · 下次自动更新 ${esc(fmtDateTime(data.nextRefreshAt))}${data.refreshing ? ' · 后台刷新中…' : ''}</span>
    <span class="spacer"></span>
    <span class="hot-src-list">
      <span class="hot-src-chip ${okSources === sources.length && sources.length ? 'ok' : 'warn'}">${okSources}/${sources.length} 个来源</span>
      ${sources.map((s) => `<span class="hot-src-chip ${s.ok ? '' : 'bad'}" title="${esc(s.error || '')}">${esc(s.name)}${s.ok ? ' ' + s.count : ' ×'}</span>`).join('')}
    </span>
  </div>
  <div class="tabs" id="hot-tabs">
    <button class="tab ${cat === 'all' ? 'active' : ''}" data-cat="all" type="button">全部 ${counts.all}</button>
    ${Object.entries(cats).map(([k, v]) => `<button class="tab ${cat === k ? 'active' : ''}" data-cat="${k}" type="button">${esc(v)} ${counts[k] || 0}</button>`).join('')}
  </div>
  ${
    list.length
      ? `<div class="hot-list">${shown.map((t, i) => hotCardHtml(t, i + 1, cat === 'all')).join('')}</div>
        ${list.length > shown.length ? `<div class="hot-more"><button class="btn btn-ghost" id="hot-more" type="button">加载更多（还有 ${list.length - shown.length} 条）</button></div>` : ''}`
      : `<div class="empty"><div class="empty-ic">◎</div><div class="empty-title">这个分类暂时没有热点</div><div>可以切到其他分类，或点右上角刷新试试。</div></div>`
  }`;
  bindHotEvents(main);
}

function bindHotEvents(main) {
  const refreshBtn = main.querySelector('#hot-refresh');
  if (refreshBtn) refreshBtn.addEventListener('click', refreshHotUI);
  main.querySelectorAll('#hot-tabs .tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      hotState.category = tab.dataset.cat;
      hotState.limit = HOT_PAGE_SIZE;
      renderHotView(main);
    });
  });
  const moreBtn = main.querySelector('#hot-more');
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      hotState.limit += HOT_PAGE_SIZE;
      renderHotView(main);
    });
  }
  const topics = hotState.data?.topics || [];
  main.querySelectorAll('.hot-card').forEach((card) => {
    const t = topics.find((x) => x.id === card.dataset.id);
    if (!t) return;
    card.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      if (btn.dataset.act === 'gen') useHotTopic(t);
      else if (btn.dataset.act === 'save') saveHotTopic(t, btn);
    });
  });
}

async function refreshHotUI() {
  if (hotState.refreshing) return;
  hotState.refreshing = true;
  const main = document.getElementById('main');
  const btn = main.querySelector('#hot-refresh');
  if (btn) {
    btn.disabled = true;
    btn.textContent = '正在刷新…';
  }
  try {
    const res = await api('/api/hot/refresh', { method: 'POST' });
    hotState.data = res;
    hotState.limit = HOT_PAGE_SIZE;
    if (!res.ok) toast(res.error || '热点来源暂时无法访问', 'err');
    else toast(`已刷新，共 ${res.topics.length} 条热点`);
  } catch (e) {
    toast(e.message, 'err');
  }
  hotState.refreshing = false;
  if (currentRoute() === 'hot') {
    renderHotView(main);
    scheduleHotAutoRefresh(++hotState.token);
  }
}

function useHotTopic(t) {
  if (!state.brands.length) {
    toast('请先创建品牌人设，再使用热点生成内容', 'err');
    location.hash = '#/brands';
    return;
  }
  const brand = hotBrandFor(t.lang);
  const zh = brand ? brand.language !== 'en' : t.lang !== 'en';
  const brandName = brand?.name || 'my brand';
  const brief = zh
    ? `热点选题：${t.title}\n来源：${t.source}${t.summary ? '\n背景：' + t.summary : ''}\n请结合我的品牌人设和业务，从一个具体、平易近人的角度切入这条热点，输出今天的内容。`
    : `Trending topic: ${t.title}\nSource: ${t.source}${t.summary ? '\nContext: ' + t.summary : ''}\nPlease connect this topic to ${brandName} from a practical, approachable angle.`;
  const ts = state.today;
  ts.date = localDate();
  if (brand) {
    ts.brandId = brand.id;
    ts.platforms = [brand.platforms?.[0] || (zh ? 'xiaohongshu' : 'instagram')];
  }
  ts.brief = brief;
  saveBrief(brief);
  ts.plan = '';
  ts.bestTimes = {};
  ts.error = '';
  ts.itemIds = new Set();
  state.pendingAutoGenerate = true;
  if (location.hash === '#/today') {
    state.pendingAutoGenerate = false;
    render().then(() => generateToday());
  } else {
    location.hash = '#/today';
  }
}

async function saveHotTopic(t, btn) {
  const brand = hotBrandFor(t.lang);
  const cat = HOT_CATEGORIES[t.category] || '';
  try {
    await api('/api/items', {
      method: 'POST',
      body: {
        type: 'topic',
        brand: brand?.id || 'all',
        title: t.title,
        content: `${t.summary ? t.summary + '\n' : ''}来源：${t.source}${t.url ? '\n' + t.url : ''}`,
        url: t.url || '',
        tags: [cat, t.source].filter(Boolean)
      }
    });
    if (btn) {
      btn.disabled = true;
      btn.textContent = '已存为选题';
    }
    toast('已存入素材库 · 选题');
  } catch (e) {
    toast(e.message, 'err');
  }
}

/* ---------------- 获客线索 & 数据周报 ---------------- */

const leadsState = { tab: 'leads', status: '', platform: '', q: '', leads: [], posts: [], reportWeek: null };

function fmtNum(n) {
  const v = Number(n) || 0;
  return v.toLocaleString('zh-CN');
}
function leadPlatformLabel(id) {
  return LEAD_PLATFORMS[id] || platformLabel(id) || id;
}

async function viewLeads(main) {
  const [{ leads }, { posts }] = await Promise.all([api('/api/leads'), api('/api/posts')]);
  leadsState.leads = leads;
  leadsState.posts = posts;
  if (!leadsState.reportWeek) leadsState.reportWeek = weekStartOf(localDate());
  leadsState.reportWeek = weekStartOf(leadsState.reportWeek);

  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>获客线索</h1>
      <p class="sub">记录每一条咨询和线索，跟进到成交；按周查看内容数据和线索来源，找到真正带来客户的内容。</p>
    </div>
    <button class="btn btn-primary" id="lead-add" type="button">＋ 登记线索</button>
  </div>
  <div class="tabs" id="leads-tabs">
    <button class="tab ${leadsState.tab === 'leads' ? 'active' : ''}" data-ltab="leads" type="button">线索登记</button>
    <button class="tab ${leadsState.tab === 'report' ? 'active' : ''}" data-ltab="report" type="button">数据周报</button>
  </div>
  <div id="leads-body"></div>`;

  main.querySelector('#lead-add').addEventListener('click', () => openLeadModal(null, {}));
  main.querySelectorAll('#leads-tabs .tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      leadsState.tab = tab.dataset.ltab;
      render();
    });
  });
  if (leadsState.tab === 'report') renderReportView(main);
  else renderLeadsView(main);
}

function filteredLeads() {
  const q = leadsState.q.trim().toLowerCase();
  return leadsState.leads.filter((l) => {
    if (leadsState.status && l.status !== leadsState.status) return false;
    if (leadsState.platform && l.source_platform !== leadsState.platform) return false;
    if (q) {
      const hay = [l.name, l.contact, l.need, l.source_content, l.note].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function leadRowHtml(l) {
  const today = localDate();
  const active = !['won', 'lost'].includes(l.status);
  const overdue = l.next_followup && l.next_followup < today && active;
  const dueToday = l.next_followup && l.next_followup === today && active;
  return `<div class="lead-row card" data-id="${l.id}">
    <div class="lead-main">
      <div class="lead-top">
        <span class="lead-name">${esc(l.name || '(未填写称呼)')}</span>
        <span class="badge ${LEAD_STATUS_BADGE[l.status] || ''}">${LEAD_STATUS[l.status] || l.status}</span>
        ${l.source_platform ? `<span class="badge plat-${l.source_platform}">${esc(leadPlatformLabel(l.source_platform))}</span>` : ''}
        ${overdue ? `<span class="badge red">跟进逾期 ${esc(l.next_followup.slice(5))}</span>` : dueToday ? '<span class="badge amber">今天跟进</span>' : active && l.next_followup ? `<span class="badge">下次跟进 ${esc(l.next_followup.slice(5))}</span>` : ''}
      </div>
      ${l.contact ? `<div class="lead-contact">${esc(l.contact)}</div>` : ''}
      ${l.need ? `<div class="lead-need">${esc(l.need)}</div>` : ''}
      ${l.source_content ? `<div class="lead-source">来源：${esc(l.source_content)}</div>` : ''}
      ${l.note ? `<div class="lead-note">备注：${esc(l.note)}</div>` : ''}
    </div>
    <div class="lead-actions">
      <select class="select sm status-select" data-field="status">
        ${Object.entries(LEAD_STATUS).map(([k, v]) => `<option value="${k}" ${l.status === k ? 'selected' : ''}>${v}</option>`).join('')}
      </select>
      <button class="btn btn-ghost btn-sm" data-act="edit" type="button">编辑</button>
      <button class="btn btn-danger btn-sm" data-act="del" type="button">删除</button>
    </div>
  </div>`;
}

function renderLeadsView(main) {
  const body = main.querySelector('#leads-body');
  if (!body) return;
  const all = leadsState.leads;
  const today = localDate();
  const total = all.length;
  const fresh = all.filter((l) => l.status === 'new').length;
  const following = all.filter((l) => ['contacted', 'quoted'].includes(l.status)).length;
  const won = all.filter((l) => l.status === 'won').length;
  const due = all.filter((l) => l.next_followup && l.next_followup <= today && !['won', 'lost'].includes(l.status)).length;

  body.innerHTML = `
  <div class="report-stats lead-stats">
    <div class="stat-tile"><span class="stat-label">全部线索</span><span class="stat-value">${total}</span><span class="stat-sub">所有登记的咨询</span></div>
    <div class="stat-tile"><span class="stat-label">新线索</span><span class="stat-value">${fresh}</span><span class="stat-sub">还没联系</span></div>
    <div class="stat-tile"><span class="stat-label">跟进中</span><span class="stat-value">${following}</span><span class="stat-sub">已联系 / 已报价</span></div>
    <div class="stat-tile"><span class="stat-label">已成交</span><span class="stat-value">${won}</span><span class="stat-sub">${total ? Math.round((won / total) * 100) + '% 成交率' : '—'}</span></div>
    <div class="stat-tile"><span class="stat-label">待跟进 / 逾期</span><span class="stat-value">${due}</span><span class="stat-sub">${due ? '优先处理' : '暂无待办'}</span></div>
  </div>
  <div class="toolbar">
    <input class="input" id="lead-q" placeholder="搜索称呼、联系方式、需求、来源…" value="${esc(leadsState.q)}">
    <select class="select" id="lead-status">
      <option value="">全部状态</option>
      ${Object.entries(LEAD_STATUS).map(([k, v]) => `<option value="${k}" ${leadsState.status === k ? 'selected' : ''}>${v}</option>`).join('')}
    </select>
    <select class="select" id="lead-platform">
      <option value="">全部来源</option>
      ${Object.entries(LEAD_PLATFORMS).map(([k, v]) => `<option value="${k}" ${leadsState.platform === k ? 'selected' : ''}>${v}</option>`).join('')}
    </select>
    <span class="spacer"></span>
    <span class="hint" id="lead-count"></span>
  </div>
  <div id="lead-list" class="lead-list"></div>`;

  enhanceSelects(body);

  const listEl = body.querySelector('#lead-list');
  const countEl = body.querySelector('#lead-count');
  const refreshList = () => {
    const list = filteredLeads();
    countEl.textContent = `共 ${list.length} 条`;
    if (!list.length) {
      listEl.innerHTML = `<div class="empty"><div class="empty-ic">◎</div><div class="empty-title">${all.length ? '没有符合条件的线索' : '还没有线索'}</div><div>${all.length ? '换个筛选条件试试。' : '有人咨询时，点右上角「登记线索」，或在内容日历里点「记线索」。'}</div></div>`;
      return;
    }
    listEl.innerHTML = list.map(leadRowHtml).join('');
    enhanceSelects(listEl);
    listEl.querySelectorAll('.lead-row').forEach((row) => {
      const id = Number(row.dataset.id);
      const findLead = () => leadsState.leads.find((x) => x.id === id);
      row.querySelector('[data-field="status"]').addEventListener('change', async (e) => {
        const l = findLead();
        if (!l) return;
        try {
          const { lead } = await api(`/api/leads/${id}`, { method: 'PUT', body: { status: e.target.value } });
          Object.assign(l, lead);
          toast('状态已更新');
          render();
        } catch (err) {
          toast(err.message, 'err');
        }
      });
      row.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-act]');
        if (!btn) return;
        const l = findLead();
        if (!l) return;
        if (btn.dataset.act === 'edit') {
          openLeadModal(l, {});
        } else if (btn.dataset.act === 'del') {
          if (!confirm('确定删除这条线索吗？')) return;
          try {
            await api(`/api/leads/${id}`, { method: 'DELETE' });
            leadsState.leads = leadsState.leads.filter((x) => x.id !== id);
            toast('已删除');
            render();
          } catch (err) {
            toast(err.message, 'err');
          }
        }
      });
    });
  };
  refreshList();

  let qTimer = null;
  body.querySelector('#lead-q').addEventListener('input', (e) => {
    leadsState.q = e.target.value;
    clearTimeout(qTimer);
    qTimer = setTimeout(refreshList, 220);
  });
  body.querySelector('#lead-status').addEventListener('change', (e) => {
    leadsState.status = e.target.value;
    refreshList();
  });
  body.querySelector('#lead-platform').addEventListener('change', (e) => {
    leadsState.platform = e.target.value;
    refreshList();
  });
}

async function openLeadModal(lead, defaults = {}) {
  const isNew = !lead;
  let posts = leadsState.posts;
  if (!posts || !posts.length) {
    try {
      posts = (await api('/api/posts')).posts;
      leadsState.posts = posts;
    } catch {
      posts = [];
    }
  }
  const cur = lead || {
    name: '',
    contact: '',
    source_platform: defaults.source_platform || '',
    source_post_id: defaults.source_post_id || '',
    source_content: defaults.source_content || '',
    need: '',
    status: 'new',
    note: '',
    next_followup: ''
  };
  const postOptions = posts.slice(0, 100);
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:620px">
      <div class="modal-head"><h2>${isNew ? '登记线索' : '编辑线索'}</h2><button class="modal-close" type="button">✕</button></div>
      <div class="modal-form">
        <div class="form-grid">
          <div class="field"><label>称呼 / 姓名</label><input class="input" id="ld-name" value="${esc(cur.name || '')}" placeholder="例如：王小姐"></div>
          <div class="field"><label>联系方式</label><input class="input" id="ld-contact" value="${esc(cur.contact || '')}" placeholder="微信 / 电话 / 邮箱"></div>
        </div>
        <div class="form-grid">
          <div class="field"><label>来源平台</label>
            <select class="select" id="ld-platform">
              <option value="">（未指定）</option>
              ${Object.entries(LEAD_PLATFORMS).map(([k, v]) => `<option value="${k}" ${cur.source_platform === k ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>关联内容（可选）</label>
            <select class="select" id="ld-post">
              <option value="">（不关联具体内容）</option>
              ${postOptions.map((p) => `<option value="${p.id}" ${Number(cur.source_post_id) === p.id ? 'selected' : ''}>${esc(p.date.slice(5))} · ${platformLabel(p.platform)} · ${esc((p.title || '(无标题)').slice(0, 22))}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="field"><label>来源内容 / 说明</label><textarea class="textarea" id="ld-source" rows="2" placeholder="例如：小红书《裸辞创业日常》评论区咨询">${esc(cur.source_content || '')}</textarea></div>
        <div class="field"><label>需求</label><textarea class="textarea" id="ld-need" rows="3" placeholder="客户想做什么、预算、时间…">${esc(cur.need || '')}</textarea></div>
        <div class="form-grid">
          <div class="field"><label>状态</label>
            <select class="select" id="ld-status">
              ${Object.entries(LEAD_STATUS).map(([k, v]) => `<option value="${k}" ${cur.status === k ? 'selected' : ''}>${v}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label>下次跟进日期</label><input class="input" type="date" id="ld-followup" value="${esc(cur.next_followup || '')}"></div>
        </div>
        <div class="field"><label>备注</label><textarea class="textarea" id="ld-note" rows="2" placeholder="沟通记录、报价、下一步…">${esc(cur.note || '')}</textarea></div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close type="button">取消</button>
          <button class="btn btn-primary" id="ld-save" type="button">保存</button>
        </div>
      </div>
    </div>
  </div>`);
  enhanceSelects(backdrop);
  const $ = (sel) => backdrop.querySelector(sel);
  $('#ld-post').addEventListener('change', (e) => {
    const p = posts.find((x) => x.id === Number(e.target.value));
    if (!p) return;
    if (!$('#ld-source').value.trim()) $('#ld-source').value = p.title || '';
    if (!$('#ld-platform').value) {
      $('#ld-platform').value = p.platform;
      $('#ld-platform').dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  $('#ld-save').addEventListener('click', async () => {
    const body = {
      name: $('#ld-name').value.trim(),
      contact: $('#ld-contact').value.trim(),
      source_platform: $('#ld-platform').value,
      source_post_id: Number($('#ld-post').value) || null,
      source_content: $('#ld-source').value.trim(),
      need: $('#ld-need').value.trim(),
      status: $('#ld-status').value,
      note: $('#ld-note').value.trim(),
      next_followup: $('#ld-followup').value
    };
    if (!body.name && !body.contact && !body.need) {
      toast('至少填写称呼、联系方式或需求中的一项', 'err');
      return;
    }
    try {
      if (isNew) await api('/api/leads', { method: 'POST', body });
      else await api(`/api/leads/${lead.id}`, { method: 'PUT', body });
      closeModal();
      toast(isNew ? '线索已登记' : '线索已更新');
      if (currentRoute() === 'leads') render();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

function renderReportView(main) {
  const body = main.querySelector('#leads-body');
  if (!body) return;
  const weekStart = weekStartOf(leadsState.reportWeek || localDate());
  leadsState.reportWeek = weekStart;
  const weekEnd = addDaysStr(weekStart, 6);
  const today = localDate();
  const currentWeek = weekStartOf(today);
  const weekPosts = leadsState.posts.filter((p) => p.date >= weekStart && p.date <= weekEnd);
  const weekLeads = leadsState.leads.filter((l) => {
    const d = localDate(new Date(l.created_at));
    return d >= weekStart && d <= weekEnd;
  });
  const sum = (list, key) => list.reduce((acc, p) => acc + (Number(p.metrics?.[key]) || 0), 0);
  const totals = {
    views: sum(weekPosts, 'views'),
    likes: sum(weekPosts, 'likes'),
    saves: sum(weekPosts, 'saves'),
    comments: sum(weekPosts, 'comments'),
    dms: sum(weekPosts, 'dms'),
    leads: sum(weekPosts, 'leads')
  };
  const published = weekPosts.filter((p) => p.status === 'published').length;
  const wonCount = weekLeads.filter((l) => l.status === 'won').length;
  const activeCount = weekLeads.filter((l) => !['won', 'lost'].includes(l.status)).length;

  const platformStats = Object.keys(PLATFORMS).map((platform) => {
    const list = weekPosts.filter((p) => p.platform === platform);
    return {
      platform,
      posts: list.length,
      views: sum(list, 'views'),
      likes: sum(list, 'likes'),
      saves: sum(list, 'saves'),
      comments: sum(list, 'comments'),
      dms: sum(list, 'dms'),
      leads: sum(list, 'leads')
    };
  });
  const topPosts = [...weekPosts]
    .sort((a, b) => (b.metrics?.leads || 0) - (a.metrics?.leads || 0) || (b.metrics?.views || 0) - (a.metrics?.views || 0) || (b.metrics?.likes || 0) - (a.metrics?.likes || 0))
    .slice(0, 5);

  const insights = [];
  if (!weekPosts.length) {
    insights.push('本周还没有内容记录。去「今日产出」生成内容，发布后到「内容日历 → 编辑」填写曝光、点赞、私信等数据。');
  } else {
    insights.push(`本周共 ${weekPosts.length} 条内容（已发布 ${published} 条）：总曝光 ${fmtNum(totals.views)}，点赞 ${fmtNum(totals.likes)}，收藏 ${fmtNum(totals.saves)}，评论 ${fmtNum(totals.comments)}，私信 ${fmtNum(totals.dms)}，内容带来咨询 ${totals.leads} 条。`);
    const bestPlat = [...platformStats].filter((s) => s.posts).sort((a, b) => (b.leads * 1000 + b.dms * 100 + b.likes) - (a.leads * 1000 + a.dms * 100 + a.likes))[0];
    if (bestPlat) insights.push(`${platformLabel(bestPlat.platform)} 是本周表现最好的平台：${bestPlat.posts} 条内容带来 ${bestPlat.leads} 条咨询、${fmtNum(bestPlat.dms)} 次私信、${fmtNum(bestPlat.views)} 曝光。`);
    if (topPosts[0]) insights.push(`表现最突出的内容是《${topPosts[0].title || '(无标题)'}》，建议下周延续这个选题角度再做一条。`);
  }
  if (weekLeads.length) {
    insights.push(`本周新增 ${weekLeads.length} 条线索：已成交 ${wonCount} 条，跟进中 ${activeCount} 条。`);
  } else {
    insights.push('本周还没有登记新线索。有咨询时，记得在内容日历点「记线索」，方便复盘哪条内容带来了客户。');
  }

  const maxSource = Math.max(1, ...Object.keys(LEAD_PLATFORMS).map((k) => weekLeads.filter((l) => l.source_platform === k).length));
  const sourceRows = Object.keys(LEAD_PLATFORMS)
    .map((k) => ({ k, count: weekLeads.filter((l) => l.source_platform === k).length }))
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);
  const statusRows = Object.entries(LEAD_STATUS)
    .map(([k, v]) => ({ k, v, count: weekLeads.filter((l) => l.status === k).length }))
    .filter((r) => r.count > 0);

  body.innerHTML = `
  <div class="report-top card">
    <div class="week-nav">
      <button class="btn btn-ghost btn-sm" id="rp-prev" type="button">‹ 上一周</button>
      <span class="week-label mono">${esc(planWeekRangeText(weekStart))}${weekStart === currentWeek ? ' · 本周' : ''}</span>
      <button class="btn btn-ghost btn-sm" id="rp-next" type="button">下一周 ›</button>
      ${weekStart !== currentWeek ? '<button class="btn btn-soft btn-sm" id="rp-today" type="button">回到本周</button>' : ''}
      <span class="spacer"></span>
      <button class="btn btn-soft btn-sm" id="rp-copy" type="button">复制周报</button>
    </div>
  </div>
  <div class="report-stats">
    <div class="stat-tile"><span class="stat-label">内容数</span><span class="stat-value">${weekPosts.length}</span><span class="stat-sub">已发布 ${published} 条</span></div>
    <div class="stat-tile"><span class="stat-label">总曝光</span><span class="stat-value">${fmtNum(totals.views)}</span><span class="stat-sub">各平台合计</span></div>
    <div class="stat-tile"><span class="stat-label">点赞 / 收藏</span><span class="stat-value">${fmtNum(totals.likes + totals.saves)}</span><span class="stat-sub">赞 ${fmtNum(totals.likes)} · 藏 ${fmtNum(totals.saves)}</span></div>
    <div class="stat-tile"><span class="stat-label">评论 / 私信</span><span class="stat-value">${fmtNum(totals.comments + totals.dms)}</span><span class="stat-sub">评 ${fmtNum(totals.comments)} · 私信 ${fmtNum(totals.dms)}</span></div>
    <div class="stat-tile"><span class="stat-label">新增线索</span><span class="stat-value">${weekLeads.length}</span><span class="stat-sub">已成交 ${wonCount} 条</span></div>
    <div class="stat-tile"><span class="stat-label">跟进中</span><span class="stat-value">${activeCount}</span><span class="stat-sub">本周新增线索</span></div>
  </div>
  <div class="card report-insight">
    <div class="report-card-title">本周要点</div>
    <ul>${insights.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
  </div>
  <div class="report-grid">
    <div class="card report-card">
      <div class="report-card-title">分平台表现</div>
      <table class="report-table">
        <thead><tr><th>平台</th><th>内容</th><th>曝光</th><th>赞</th><th>藏</th><th>评</th><th>私信</th><th>咨询</th></tr></thead>
        <tbody>
          ${platformStats
            .map(
              (s) => `<tr>
                <td><span class="badge plat-${s.platform}">${platformLabel(s.platform)}</span></td>
                <td class="mono">${s.posts}</td><td class="mono">${fmtNum(s.views)}</td><td class="mono">${fmtNum(s.likes)}</td>
                <td class="mono">${fmtNum(s.saves)}</td><td class="mono">${fmtNum(s.comments)}</td><td class="mono">${fmtNum(s.dms)}</td><td class="mono">${s.leads}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    <div class="card report-card">
      <div class="report-card-title">线索来源</div>
      ${
        sourceRows.length
          ? `<div class="source-bars">${sourceRows
              .map(
                (r) => `<div class="source-bar-row">
                  <span class="source-bar-label">${esc(leadPlatformLabel(r.k))}</span>
                  <span class="source-bar-track"><span class="source-bar-fill" style="width:${Math.max(8, Math.round((r.count / maxSource) * 100))}%"></span></span>
                  <span class="source-bar-num mono">${r.count}</span>
                </div>`
              )
              .join('')}</div>`
          : '<div class="hint" style="padding:10px 0">本周还没有登记线索。</div>'
      }
      ${
        statusRows.length
          ? `<div class="report-sub-title">线索状态</div><div class="chips">${statusRows.map((r) => `<span class="badge ${LEAD_STATUS_BADGE[r.k] || ''}">${r.v} ${r.count}</span>`).join('')}</div>`
          : ''
      }
    </div>
  </div>
  <div class="card report-card">
    <div class="report-card-title">本周内容排行（按咨询、曝光排序）</div>
    ${
      topPosts.length
        ? `<div class="top-posts">${topPosts
            .map(
              (p, i) => `<div class="top-post-row">
                <span class="top-post-rank mono">${i + 1}</span>
                <span class="badge plat-${p.platform}">${platformLabel(p.platform)}</span>
                <div class="top-post-main">
                  <div class="top-post-title">${esc(p.title || '(无标题)')}</div>
                  <div class="hint">${esc(p.date)} · ${esc(brandShort(p.brand))}</div>
                </div>
                <div class="top-post-metrics mono">
                  <span>曝光 ${fmtNum(p.metrics?.views || 0)}</span>
                  <span>赞 ${fmtNum(p.metrics?.likes || 0)}</span>
                  <span>私信 ${fmtNum(p.metrics?.dms || 0)}</span>
                  <span>咨询 ${fmtNum(p.metrics?.leads || 0)}</span>
                </div>
              </div>`
            )
            .join('')}</div>`
        : '<div class="hint" style="padding:10px 0">本周还没有内容。</div>'
    }
  </div>`;

  body.querySelector('#rp-prev').addEventListener('click', () => {
    leadsState.reportWeek = addDaysStr(weekStart, -7);
    render();
  });
  body.querySelector('#rp-next').addEventListener('click', () => {
    leadsState.reportWeek = addDaysStr(weekStart, 7);
    render();
  });
  const todayBtn = body.querySelector('#rp-today');
  if (todayBtn) {
    todayBtn.addEventListener('click', () => {
      leadsState.reportWeek = weekStartOf(localDate());
      render();
    });
  }
  body.querySelector('#rp-copy').addEventListener('click', () => {
    const lines = [
      `【内容周报】${planWeekRangeText(weekStart)}`,
      `内容 ${weekPosts.length} 条（已发布 ${published}）｜曝光 ${fmtNum(totals.views)}｜赞 ${fmtNum(totals.likes)}｜藏 ${fmtNum(totals.saves)}｜评 ${fmtNum(totals.comments)}｜私信 ${fmtNum(totals.dms)}｜内容咨询 ${totals.leads}`,
      `分平台：${platformStats.filter((s) => s.posts).map((s) => `${platformLabel(s.platform)} ${s.posts} 条（曝光 ${fmtNum(s.views)}，咨询 ${s.leads}）`).join('；') || '无'}`,
      `新增线索 ${weekLeads.length} 条（已成交 ${wonCount}，跟进中 ${activeCount}）`,
      ...insights.map((t) => `· ${t}`)
    ];
    copyText(lines.join('\n'));
  });
}

/* ---------------- 品牌人设 ---------------- */

let brandEditId = null;

async function viewBrands(main) {
  const id = brandEditId || state.brands[0]?.id;
  const b = state.brands.find((x) => x.id === id) || state.brands[0];
  if (!b) {
    const aiOn = aiConfigured();
    main.innerHTML = `
    <div class="page-head">
      <div>
        <h1>品牌人设</h1>
        <p class="sub">写清楚账号是谁、怎么说话、发什么栏目——生成内容时会严格参考这里。</p>
      </div>
    </div>
    <div class="card onboard-empty">
      <div class="empty">
        <div class="empty-ic">✦</div>
        <div class="empty-title">还没有品牌人设</div>
        <div>先创建第一个账号人设。${aiOn ? '让 AI 根据你的业务一键生成，或者手动填写都可以。' : '接入 AI 后可以让 AI 一键生成完整人设，也可以先手动填写。'}</div>
        <div class="onboard-actions" style="justify-content:center;margin-top:18px">
          <button class="btn btn-primary" id="bf-empty-ai" type="button">✨ AI 帮我生成人设</button>
          <button class="btn btn-ghost" id="bf-empty-add" type="button">手动填写</button>
          ${aiOn ? '' : '<a class="btn btn-ghost" href="#/settings">先接入 AI</a>'}
        </div>
      </div>
    </div>`;
    main.querySelector('#bf-empty-ai')?.addEventListener('click', () => openBrandAddModal({ focusAi: true }));
    main.querySelector('#bf-empty-add')?.addEventListener('click', () => openBrandAddModal({}));
    return;
  }
  brandEditId = b.id;
  const c = b.colors || { bg: '#FBF4EE', ink: '#2B211B', accent: '#C96F5B', soft: '#EAD9CD' };

  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>品牌人设</h1>
      <p class="sub">写清楚账号是谁、怎么说话、发什么栏目——生成内容时会严格参考这里。</p>
    </div>
    <button class="btn btn-primary" id="bf-add" type="button">＋ 新增账号</button>
  </div>
  <div class="tabs">
    ${state.brands.map((x) => `<button class="tab ${x.id === b.id ? 'active' : ''}" data-tab="${x.id}">${esc(x.name)}</button>`).join('')}
  </div>
  <div class="card brand-form">
    <div class="form-grid">
      <div class="field"><label>账号名称</label><input class="input" id="bf-name" value="${esc(b.name)}"></div>
      <div class="field"><label>账号 ID / Handle</label><input class="input" id="bf-handle" value="${esc(b.handle || '')}"></div>
    </div>
    <div class="form-grid-3">
      <div class="field"><label>输出语言</label>
        <select class="select" id="bf-language">
          <option value="zh" ${b.language !== 'en' ? 'selected' : ''}>中文</option>
          <option value="en" ${b.language === 'en' ? 'selected' : ''}>英文 English</option>
        </select>
      </div>
      <div class="field"><label>网站</label><input class="input" id="bf-website" value="${esc(b.website || '')}" placeholder="https://"></div>
      <div class="field"><label>平台</label>
        <div class="chips" id="bf-platforms" style="padding-top:3px">
          ${Object.entries(PLATFORMS)
            .map(
              ([k, p]) =>
                `<label class="chip ${b.platforms?.includes(k) ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:5px"><input type="checkbox" value="${k}" ${b.platforms?.includes(k) ? 'checked' : ''} style="accent-color:var(--accent)">${p.label}</label>`
            )
            .join('')}
        </div>
      </div>
    </div>
    <div class="field"><label>人设（是谁、在做什么、想给人什么感觉）</label><textarea class="textarea" id="bf-persona" rows="4">${esc(b.persona || '')}</textarea></div>
    <div class="form-grid">
      <div class="field"><label>目标受众</label><textarea class="textarea" id="bf-audience" rows="3">${esc(b.audience || '')}</textarea></div>
      <div class="field"><label>语气风格</label><textarea class="textarea" id="bf-tone" rows="3">${esc(b.tone || '')}</textarea></div>
    </div>
    <div class="form-grid">
      <div class="field"><label>必须做到（每行一条）</label><textarea class="textarea" id="bf-dos" rows="6">${esc((b.dos || []).join('\n'))}</textarea></div>
      <div class="field"><label>绝对避免（每行一条）</label><textarea class="textarea" id="bf-donts" rows="6">${esc((b.donts || []).join('\n'))}</textarea></div>
    </div>
    <div class="field"><label>内容栏目（每行一条，格式：名称：描述）</label><textarea class="textarea" id="bf-pillars" rows="6">${esc((b.pillars || []).map((p) => `${p.name}：${p.desc}`).join('\n'))}</textarea></div>
    <div class="field"><label>转化引导 CTA</label><textarea class="textarea" id="bf-cta" rows="2">${esc(b.cta || '')}</textarea></div>
    <div class="field"><label>语气参考样例（贴一段你最满意的历史内容）</label><textarea class="textarea" id="bf-sample" rows="5">${esc(b.sample || '')}</textarea></div>
    <div class="form-grid">
      <div class="field"><label>配图卡配色 · 主色</label><div class="color-row"><input type="color" id="bf-color-accent" value="${esc(c.accent)}"><input class="input sm" id="bf-color-accent-text" value="${esc(c.accent)}"></div></div>
      <div class="field"><label>配图卡配色 · 背景</label><div class="color-row"><input type="color" id="bf-color-bg" value="${esc(c.bg)}"><input class="input sm" id="bf-color-bg-text" value="${esc(c.bg)}"></div></div>
      <div class="field"><label>配图卡配色 · 文字</label><div class="color-row"><input type="color" id="bf-color-ink" value="${esc(c.ink)}"><input class="input sm" id="bf-color-ink-text" value="${esc(c.ink)}"></div></div>
    </div>
    <div class="form-actions">
      <button class="btn btn-primary" id="bf-save">保存人设</button>
      <span class="hint">保存后，新生成的内容会立刻按新的人设来写。</span>
      ${state.brands.length > 1 ? '<button class="btn btn-danger" id="bf-delete" type="button" style="margin-left:auto">删除此账号</button>' : ''}
    </div>
  </div>`;

  enhanceSelects(main);
  main.querySelector('#bf-add').addEventListener('click', openBrandAddModal);
  const delBtn = main.querySelector('#bf-delete');
  if (delBtn) {
    delBtn.addEventListener('click', async () => {
      if (!confirm(`确定删除账号「${b.name}」吗？\n已有的内容和素材不会被删除，但不再关联这个账号。`)) return;
      try {
        await api(`/api/brands/${b.id}`, { method: 'DELETE' });
        state.brands = state.brands.filter((x) => x.id !== b.id);
        brandEditId = state.brands[0]?.id || null;
        if (state.today && state.today.brandId === b.id && state.brands[0]) {
          state.today.brandId = state.brands[0].id;
          state.today.platforms = [...(state.brands[0].platforms || [])];
          loadBrief();
        }
        if (planState.brandId === b.id) planState.brandId = null;
        toast('账号已删除');
        render();
      } catch (e) {
        toast(e.message, 'err');
      }
    });
  }
  main.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      brandEditId = tab.dataset.tab;
      render();
    });
  });

  main.querySelector('#bf-platforms').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (!cb) return;
    cb.closest('.chip').classList.toggle('active', cb.checked);
  });

  const syncColor = (id) => {
    const color = main.querySelector(`#bf-color-${id}`);
    const text = main.querySelector(`#bf-color-${id}-text`);
    color.addEventListener('input', () => {
      text.value = color.value;
    });
    text.addEventListener('input', () => {
      if (/^#[0-9a-fA-F]{6}$/.test(text.value)) color.value = text.value;
    });
  };
  ['accent', 'bg', 'ink'].forEach(syncColor);

  main.querySelector('#bf-save').addEventListener('click', async () => {
    const $ = (sel) => main.querySelector(sel);
    const lines = (sel) =>
      $(sel)
        .value.split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    const platforms = [...main.querySelectorAll('#bf-platforms input:checked')].map((x) => x.value);
    const pillars = lines('#bf-pillars').map((line) => {
      const i = line.search(/[：:]/);
      if (i > 0) return { name: line.slice(0, i).trim(), desc: line.slice(i + 1).trim() };
      return { name: line, desc: '' };
    });
    const body = {
      name: $('#bf-name').value.trim(),
      handle: $('#bf-handle').value.trim(),
      website: $('#bf-website').value.trim(),
      language: $('#bf-language').value,
      platforms: platforms.length ? platforms : b.platforms,
      persona: $('#bf-persona').value.trim(),
      audience: $('#bf-audience').value.trim(),
      tone: $('#bf-tone').value.trim(),
      dos: lines('#bf-dos'),
      donts: lines('#bf-donts'),
      pillars,
      cta: $('#bf-cta').value.trim(),
      sample: $('#bf-sample').value.trim(),
      colors: {
        accent: $('#bf-color-accent-text').value.trim() || c.accent,
        bg: $('#bf-color-bg-text').value.trim() || c.bg,
        ink: $('#bf-color-ink-text').value.trim() || c.ink,
        soft: c.soft || '#EAD9CD'
      }
    };
    try {
      const { brand } = await api(`/api/brands/${b.id}`, { method: 'PUT', body });
      const idx = state.brands.findIndex((x) => x.id === brand.id);
      if (idx >= 0) state.brands[idx] = brand;
      toast('人设已保存');
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

function openBrandAddModal(opts = {}) {
  const aiOn = aiConfigured();
  let aiColors = null;
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal" style="max-width:680px">
      <div class="modal-head"><h2>新增账号人设</h2><button class="modal-close" type="button">✕</button></div>
      <div class="modal-form">
        <div class="ai-gen-box">
          <div class="ai-gen-head">
            <strong>✨ AI 帮我生成人设</strong>
            <span class="hint">${aiOn ? '描述你的业务方向，AI 会补全人设、受众、语气、栏目、CTA 和语气样例。' : '还没有配置 AI 接口。'}</span>
          </div>
          ${
            aiOn
              ? `<div class="field"><label>你的业务 / 账号是做什么的 <span class="req">*</span></label><textarea class="textarea" id="ba-gen-business" rows="3" placeholder="例如：做独立站搭建、企业官网和 SEO/GEO 优化，主要帮外贸和出海品牌获客；同时分享女性创业日常。"></textarea></div>
                <div class="form-grid">
                  <div class="field"><label>目标受众（可选）</label><input class="input" id="ba-gen-audience" placeholder="例如：想做独立站和出海生意的女生、外贸老板"></div>
                  <div class="field"><label>语气偏好（可选）</label><input class="input" id="ba-gen-tone" placeholder="例如：平易近人、真诚、像朋友聊天"></div>
                </div>
                <div class="field"><label>转化目标 / 希望引导用户做什么（可选）</label><input class="input" id="ba-gen-goal" placeholder="例如：私信咨询独立站诊断、访问网站"></div>
                <div class="ai-gen-actions">
                  <button class="btn btn-ghost" id="ba-ai-gen" type="button">✨ 生成人设</button>
                  <span class="hint" id="ba-ai-status"></span>
                </div>`
              : `<div class="hint">先到 <a href="#/settings" data-close>设置</a> 接入 AI 接口，就可以让 AI 帮你生成完整人设；也可以直接在下面手动填写。</div>`
          }
        </div>
        <div class="form-grid">
          <div class="field"><label>账号名称</label><input class="input" id="ba-name" placeholder="例如：小红书 · 我的创业日常"></div>
          <div class="field"><label>账号 ID / Handle</label><input class="input" id="ba-handle" placeholder="@yourhandle"></div>
        </div>
        <div class="form-grid">
          <div class="field"><label>输出语言</label>
            <select class="select" id="ba-language">
              <option value="zh">中文</option>
              <option value="en">英文 English</option>
            </select>
          </div>
          <div class="field"><label>网站</label><input class="input" id="ba-website" placeholder="https://"></div>
        </div>
        <div class="field"><label>发布平台</label>
          <div class="chips" id="ba-platforms">
            ${Object.entries(PLATFORMS)
              .map(
                ([k, p], i) =>
                  `<label class="chip ${i === 0 ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:5px"><input type="checkbox" value="${k}" ${i === 0 ? 'checked' : ''} style="accent-color:var(--accent)">${p.label}</label>`
              )
              .join('')}
          </div>
        </div>
        <div class="field"><label>人设（是谁、在做什么、想给人什么感觉）</label><textarea class="textarea" id="ba-persona" rows="3"></textarea></div>
        <div class="form-grid">
          <div class="field"><label>目标受众</label><textarea class="textarea" id="ba-audience" rows="2"></textarea></div>
          <div class="field"><label>语气风格</label><textarea class="textarea" id="ba-tone" rows="2"></textarea></div>
        </div>
        <div class="form-grid">
          <div class="field"><label>必须做到（每行一条）</label><textarea class="textarea" id="ba-dos" rows="4" placeholder="用第一人称讲故事&#10;多写具体细节"></textarea></div>
          <div class="field"><label>绝对避免（每行一条）</label><textarea class="textarea" id="ba-donts" rows="4" placeholder="不要硬广&#10;不要夸大承诺"></textarea></div>
        </div>
        <div class="field"><label>内容栏目（每行一条，格式：名称：描述）</label><textarea class="textarea" id="ba-pillars" rows="3" placeholder="日常分享：分享真实的工作与生活"></textarea></div>
        <div class="field"><label>转化引导 CTA</label><textarea class="textarea" id="ba-cta" rows="2"></textarea></div>
        <div class="field"><label>语气参考样例（贴一段你最满意的历史内容）</label><textarea class="textarea" id="ba-sample" rows="3"></textarea></div>
        <div class="hint">创建后可以在「品牌人设」页继续完善配图配色等设置。</div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close type="button">取消</button>
          <button class="btn btn-primary" id="ba-save" type="button">创建账号</button>
        </div>
      </div>
    </div>
  </div>`);
  enhanceSelects(backdrop);
  const $ = (sel) => backdrop.querySelector(sel);
  backdrop.querySelector('#ba-platforms').addEventListener('change', (e) => {
    const cb = e.target.closest('input[type="checkbox"]');
    if (cb) cb.closest('.chip').classList.toggle('active', cb.checked);
  });

  const aiBtn = backdrop.querySelector('#ba-ai-gen');
  if (aiBtn) {
    aiBtn.addEventListener('click', async () => {
      const business = $('#ba-gen-business').value.trim();
      if (!business) {
        toast('先写一下你的业务或账号方向', 'err');
        $('#ba-gen-business').focus();
        return;
      }
      const platforms = [...backdrop.querySelectorAll('#ba-platforms input:checked')].map((x) => x.value);
      if (!platforms.length) {
        toast('请至少选择一个发布平台', 'err');
        return;
      }
      aiBtn.disabled = true;
      aiBtn.textContent = '正在生成…';
      const statusEl = $('#ba-ai-status');
      if (statusEl) statusEl.textContent = '通常需要 15-40 秒';
      try {
        const { brand } = await api('/api/brands/generate', {
          method: 'POST',
          body: {
            name: $('#ba-name').value.trim(),
            handle: $('#ba-handle').value.trim(),
            website: $('#ba-website').value.trim(),
            language: $('#ba-language').value,
            platforms,
            business,
            audience: $('#ba-gen-audience').value.trim(),
            tone: $('#ba-gen-tone').value.trim(),
            goal: $('#ba-gen-goal').value.trim()
          }
        });
        if (!$('#ba-name').value.trim() && brand.name) $('#ba-name').value = brand.name;
        if (!$('#ba-handle').value.trim() && brand.handle) $('#ba-handle').value = brand.handle;
        if (!$('#ba-website').value.trim() && brand.website) $('#ba-website').value = brand.website;
        if (brand.language && $('#ba-language').value !== brand.language) {
          $('#ba-language').value = brand.language;
          $('#ba-language').dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (Array.isArray(brand.platforms) && brand.platforms.length) {
          backdrop.querySelectorAll('#ba-platforms input[type="checkbox"]').forEach((cb) => {
            cb.checked = brand.platforms.includes(cb.value);
            cb.closest('.chip')?.classList.toggle('active', cb.checked);
          });
        }
        $('#ba-persona').value = brand.persona || '';
        $('#ba-audience').value = brand.audience || '';
        $('#ba-tone').value = brand.tone || '';
        $('#ba-dos').value = (brand.dos || []).join('\n');
        $('#ba-donts').value = (brand.donts || []).join('\n');
        $('#ba-pillars').value = (brand.pillars || []).map((p) => `${p.name}：${p.desc}`).join('\n');
        $('#ba-cta').value = brand.cta || '';
        $('#ba-sample').value = brand.sample || '';
        aiColors = brand.colors || null;
        toast('人设已生成，检查修改后点「创建账号」');
      } catch (e) {
        toast(e.message, 'err');
      } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = '✨ 重新生成';
        if (statusEl) statusEl.textContent = '';
      }
    });
    if (opts.focusAi) {
      setTimeout(() => $('#ba-gen-business')?.focus(), 80);
    }
  } else if (opts.focusAi) {
    toast('还没有配置 AI 接口，可以先手动填写，或到「设置」接入 AI', 'err');
  }

  backdrop.querySelector('#ba-save').addEventListener('click', async () => {
    const name = $('#ba-name').value.trim();
    if (!name) {
      toast('请填写账号名称', 'err');
      return;
    }
    const platforms = [...backdrop.querySelectorAll('#ba-platforms input:checked')].map((x) => x.value);
    if (!platforms.length) {
      toast('请至少选择一个发布平台', 'err');
      return;
    }
    const lines = (sel) =>
      $(sel)
        .value.split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    const pillars = lines('#ba-pillars').map((line) => {
      const i = line.search(/[：:]/);
      return i > 0 ? { name: line.slice(0, i).trim(), desc: line.slice(i + 1).trim() } : { name: line, desc: '' };
    });
    try {
      const body = {
        name,
        handle: $('#ba-handle').value.trim(),
        language: $('#ba-language').value,
        website: $('#ba-website').value.trim(),
        platforms,
        persona: $('#ba-persona').value.trim(),
        audience: $('#ba-audience').value.trim(),
        tone: $('#ba-tone').value.trim(),
        dos: lines('#ba-dos'),
        donts: lines('#ba-donts'),
        pillars,
        cta: $('#ba-cta').value.trim(),
        sample: $('#ba-sample').value.trim()
      };
      if (aiColors) body.colors = aiColors;
      const { brand } = await api('/api/brands', { method: 'POST', body });
      const wasEmpty = state.brands.length === 0;
      state.brands.push(brand);
      brandEditId = brand.id;
      closeModal();
      toast(wasEmpty ? '人设已创建，开始生成今日内容吧' : '账号已创建');
      if (wasEmpty) {
        state.today.brandId = brand.id;
        state.today.platforms = [...(brand.platforms || [])];
        loadBrief();
        if (location.hash === '#/today' || !location.hash) render();
        else location.hash = '#/today';
      } else {
        render();
      }
    } catch (e) {
      toast(e.message, 'err');
    }
  });
}

/* ---------------- 设置 ---------------- */

async function viewSettings(main) {
  const s = state.settings || { baseUrl: '', model: '', temperature: 0.8, hasApiKey: false, apiKeyMasked: '' };
  main.innerHTML = `
  <div class="page-head">
    <div>
      <h1>设置</h1>
      <p class="sub">配置 AI 接口后，工作台会按品牌人设生成每日规划、各平台文案和配图卡文案。</p>
    </div>
  </div>
  ${
    !state.brands.length
      ? `<div class="card onboard-next">
          <div>
            <strong>${aiConfigured() ? 'AI 已连接，下一步创建你的品牌人设' : '还没有品牌人设'}</strong>
            <div class="hint">${aiConfigured() ? '到「品牌人设」描述你的业务，AI 会一键生成完整人设供你修改保存。' : '保存 AI 接口后，即可让 AI 帮你生成人设；也可以手动填写。'}</div>
          </div>
          <a class="btn btn-primary" href="#/brands">去创建人设</a>
        </div>`
      : ''
  }
  <div class="card settings-card">
    <div class="field">
      <label>接口地址 Base URL（OpenAI 兼容）</label>
      <input class="input" id="st-baseUrl" value="${esc(s.baseUrl)}" placeholder="例如 https://api.deepseek.com/v1">
    </div>
    <div class="form-grid">
      <div class="field">
        <label>模型名称</label>
        <input class="input" id="st-model" value="${esc(s.model)}" placeholder="例如 deepseek-chat">
      </div>
      <div class="field">
        <label>温度（0-1.2，越高越有创意）</label>
        <input class="input" id="st-temp" type="number" min="0" max="1.2" step="0.1" value="${esc(s.temperature ?? 0.8)}">
      </div>
    </div>
    <div class="field">
      <label>API Key ${s.hasApiKey ? `<span class="badge green">已保存 ${esc(s.apiKeyMasked)}</span>` : '<span class="badge">未设置</span>'}</label>
      <input class="input" id="st-key" type="password" placeholder="${s.hasApiKey ? '留空表示不修改，输入新 Key 可替换' : '粘贴你的 API Key'}" autocomplete="off">
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <button class="btn btn-primary" id="st-save">保存设置</button>
      <button class="btn btn-ghost" id="st-test">测试连接</button>
      ${s.hasApiKey ? '<button class="btn btn-danger btn-sm" id="st-clear">清除 Key</button>' : ''}
      <span class="hint" id="st-status"></span>
    </div>
    <div id="st-result"></div>
    <div class="settings-note">
      <strong>怎么填：</strong>支持所有 OpenAI 兼容的对话接口（DeepSeek、OpenAI、Moonshot、通义千问等）。<br>
      · DeepSeek：Base URL 填 <code>https://api.deepseek.com/v1</code>，模型填 <code>deepseek-chat</code><br>
      · OpenAI：Base URL 填 <code>https://api.openai.com/v1</code>，模型填 <code>gpt-4o-mini</code> 等<br>
      · 不配置也能用：会生成「离线模板草稿」，但文案质量有限。<br>
      · Key 只保存在本机 <code>data/settings.json</code>，不会上传到别处。
    </div>
  </div>
  <div class="card settings-card" style="margin-top:18px">
    <div>
      <div style="font-weight:700;font-size:15px;margin-bottom:4px">生图接口（可选，与文字接口分开配置）</div>
      <div class="hint">只用来在配图卡里生成「背景图」，文字仍由模板叠加。支持 OpenAI 兼容的 <code>/images/generations</code> 接口。</div>
    </div>
    <div class="field">
      <label>快速预设</label>
      <div class="chips" id="st-img-presets">
        <button class="chip" type="button" data-img-preset="ark">火山方舟 · 豆包 Seedream（推荐）</button>
        <button class="chip" type="button" data-img-preset="silicon">硅基流动 · Flux</button>
      </div>
    </div>
    <div class="field">
      <label>生图接口地址 Base URL</label>
      <input class="input" id="st-img-baseUrl" value="${esc(s.imageBaseUrl || '')}" placeholder="例如 https://ark.cn-beijing.volces.com/api/v3">
    </div>
    <div class="form-grid">
      <div class="field">
        <label>生图模型</label>
        <input class="input" id="st-img-model" value="${esc(s.imageModel || '')}" placeholder="例如 doubao-seedream-3-0-t2i-250415">
      </div>
      <div class="field">
        <label>生图 API Key ${s.hasImageKey ? `<span class="badge green">已保存 ${esc(s.imageApiKeyMasked || '')}</span>` : '<span class="badge">未设置</span>'}</label>
        <input class="input" id="st-img-key" type="password" placeholder="${s.hasImageKey ? '留空表示不修改' : '粘贴生图服务的 API Key'}" autocomplete="off">
      </div>
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <button class="btn btn-primary" id="st-img-save" type="button">保存生图设置</button>
      ${s.hasImageKey ? '<button class="btn btn-danger btn-sm" id="st-img-clear" type="button">清除生图 Key</button>' : ''}
    </div>
    <div class="settings-note">
      · 火山方舟：在「火山引擎控制台 → 火山方舟 → API Key 管理」创建 Key，模型填你开通的 Seedream 模型 ID 或推理接入点 ID。<br>
      · 硅基流动：Base URL 填 <code>https://api.siliconflow.cn/v1</code>，模型填 <code>black-forest-labs/FLUX.1-schnell</code> 等。<br>
      · 生图 Key 同样只保存在本机 <code>data/settings.json</code>。
    </div>
  </div>
  <div class="card settings-card" style="margin-top:18px">
    <div>
      <div style="font-weight:700;font-size:15px;margin-bottom:4px">自动发布 · X（Twitter）官方 API</div>
      <div class="hint">在 X 开发者后台创建 App（权限设为 Read and write），生成 Consumer Key/Secret 和 Access Token/Secret。发布时直接调用 X API v2，支持文字和配图。</div>
    </div>
    <div class="form-grid">
      <div class="field">
        <label>Consumer Key (API Key)</label>
        <input class="input" id="st-x-ck" type="password" autocomplete="off" placeholder="${s.hasXKeys ? '已保存，留空不修改' : '填写 X API Key'}">
      </div>
      <div class="field">
        <label>Consumer Secret (API Secret)</label>
        <input class="input" id="st-x-cs" type="password" autocomplete="off" placeholder="${s.hasXKeys ? '已保存，留空不修改' : '填写 API Secret'}">
      </div>
      <div class="field">
        <label>Access Token</label>
        <input class="input" id="st-x-at" type="password" autocomplete="off" placeholder="${s.hasXKeys ? '已保存，留空不修改' : '填写用户 Access Token'}">
      </div>
      <div class="field">
        <label>Access Token Secret</label>
        <input class="input" id="st-x-ats" type="password" autocomplete="off" placeholder="${s.hasXKeys ? '已保存，留空不修改' : '填写 Access Token Secret'}">
      </div>
    </div>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <button class="btn btn-primary" id="st-x-save" type="button">保存 X 凭证</button>
      <button class="btn btn-ghost" id="st-x-test" type="button">测试凭证</button>
      ${s.hasXKeys ? '<button class="btn btn-danger btn-sm" id="st-x-clear" type="button">清除 X 凭证</button>' : ''}
      <span class="hint" id="st-x-status"></span>
    </div>
    <div id="st-x-result"></div>
    <div class="settings-note">
      · 获取方式：X Developer Portal → 你的 App → Keys and tokens；修改权限后需要重新生成 Access Token。<br>
      · 凭证只保存在本机 <code>data/settings.json</code>。<br>
      · 其他平台（小红书草稿箱、Instagram、TikTok）使用「浏览器自动化」：发布时会自动打开本机 Chrome，首次需在弹出的窗口里登录对应平台，登录状态会保存在本机。
    </div>
  </div>
  <div class="card settings-card" style="margin-top:18px">
    <div>
      <div style="font-weight:700;font-size:15px;margin-bottom:4px">手机与电脑同步</div>
      <div class="hint">手机和电脑连同一个 Wi-Fi，用手机扫码打开工作台；随手记录的想法和照片会直接存进电脑上的素材库。</div>
    </div>
    <div><button class="btn btn-primary" id="st-phone" type="button">显示手机访问二维码</button></div>
  </div>`;

  const $ = (sel) => main.querySelector(sel);
  $('#st-phone').addEventListener('click', openPhoneModal);

  const IMG_PRESETS = {
    ark: { baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-seedream-3-0-t2i-250415' },
    silicon: { baseUrl: 'https://api.siliconflow.cn/v1', model: 'black-forest-labs/FLUX.1-schnell' }
  };
  main.querySelectorAll('[data-img-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = IMG_PRESETS[btn.dataset.imgPreset];
      if (!p) return;
      $('#st-img-baseUrl').value = p.baseUrl;
      $('#st-img-model').value = p.model;
      toast('已填入预设，请补充你的 API Key 后保存');
    });
  });
  $('#st-img-save').addEventListener('click', async () => {
    const body = {
      imageBaseUrl: $('#st-img-baseUrl').value.trim(),
      imageModel: $('#st-img-model').value.trim()
    };
    const key = $('#st-img-key').value.trim();
    if (key) body.imageApiKey = key;
    try {
      const { settings } = await api('/api/settings', { method: 'PUT', body });
      state.settings = settings;
      toast('生图设置已保存');
      render();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
  const imgClear = $('#st-img-clear');
  if (imgClear) {
    imgClear.addEventListener('click', async () => {
      if (!confirm('确定清除已保存的生图 API Key 吗？')) return;
      try {
        const { settings } = await api('/api/settings', { method: 'PUT', body: { clearImageKey: true } });
        state.settings = settings;
        toast('已清除生图 Key');
        render();
      } catch (e) {
        toast(e.message, 'err');
      }
    });
  }
  const xFieldMap = { xConsumerKey: '#st-x-ck', xConsumerSecret: '#st-x-cs', xAccessToken: '#st-x-at', xAccessTokenSecret: '#st-x-ats' };
  const collectX = () => {
    const body = {};
    for (const [k, sel] of Object.entries(xFieldMap)) {
      const v = $(sel).value.trim();
      if (v) body[k] = v;
    }
    return body;
  };
  $('#st-x-save').addEventListener('click', async () => {
    const body = collectX();
    if (!Object.keys(body).length) {
      toast('请至少填写一项要更新的 X 凭证', 'err');
      return;
    }
    try {
      const { settings } = await api('/api/settings', { method: 'PUT', body });
      state.settings = settings;
      toast('X 凭证已保存');
      render();
    } catch (e) {
      toast(e.message, 'err');
    }
  });
  $('#st-x-test').addEventListener('click', async () => {
    const statusEl = $('#st-x-status');
    const resultEl = $('#st-x-result');
    try {
      const body = collectX();
      if (Object.keys(body).length) {
        const { settings } = await api('/api/settings', { method: 'PUT', body });
        state.settings = settings;
      }
      statusEl.textContent = '正在验证…';
      const res = await api('/api/publish/x-test', { method: 'POST' });
      statusEl.textContent = '';
      if (res.ok) {
        resultEl.innerHTML = `<div class="test-result ok">X 凭证有效：@${esc(res.user.username || '')}${res.user.name ? '（' + esc(res.user.name) + '）' : ''}</div>`;
      } else {
        resultEl.innerHTML = `<div class="test-result fail">${esc(res.error || '验证失败')}</div>`;
      }
    } catch (e) {
      statusEl.textContent = '';
      resultEl.innerHTML = `<div class="test-result fail">${esc(e.message)}</div>`;
    }
  });
  const xClear = $('#st-x-clear');
  if (xClear) {
    xClear.addEventListener('click', async () => {
      if (!confirm('确定清除已保存的 X API 凭证吗？')) return;
      try {
        const { settings } = await api('/api/settings', { method: 'PUT', body: { clearXKeys: true } });
        state.settings = settings;
        toast('已清除 X 凭证');
        render();
      } catch (e) {
        toast(e.message, 'err');
      }
    });
  }
  const collect = () => ({
    baseUrl: $('#st-baseUrl').value.trim(),
    model: $('#st-model').value.trim(),
    temperature: Number($('#st-temp').value) || 0.8,
    apiKey: $('#st-key').value.trim()
  });
  const save = async () => {
    const body = collect();
    if (!body.apiKey) delete body.apiKey;
    const { settings } = await api('/api/settings', { method: 'PUT', body });
    state.settings = settings;
    renderAiStatus();
    return settings;
  };

  $('#st-save').addEventListener('click', async () => {
    try {
      await save();
      toast('设置已保存');
      render();
    } catch (e) {
      toast(e.message, 'err');
    }
  });

  $('#st-test').addEventListener('click', async () => {
    const result = $('#st-result');
    try {
      await save();
      $('#st-status').textContent = '正在测试…';
      const res = await api('/api/settings/test', { method: 'POST' });
      $('#st-status').textContent = '';
      if (res.ok) {
        result.innerHTML = `<div class="test-result ok">连接成功，模型回复：${esc(res.reply)}</div>`;
      } else {
        result.innerHTML = `<div class="test-result fail">连接失败：${esc(res.error)}</div>`;
      }
    } catch (e) {
      $('#st-status').textContent = '';
      result.innerHTML = `<div class="test-result fail">${esc(e.message)}</div>`;
    }
  });

  const clearBtn = $('#st-clear');
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (!confirm('确定清除已保存的 API Key 吗？')) return;
      try {
        const { settings } = await api('/api/settings', { method: 'PUT', body: { clearKey: true } });
        state.settings = settings;
        renderAiStatus();
        toast('已清除 Key');
        render();
      } catch (e) {
        toast(e.message, 'err');
      }
    });
  }
}

/* ---------------- 配图卡生成 ---------------- */

function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return { r: 36, g: 29, b: 24 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgba(hex, a) {
  const c = hexToRgb(hex);
  return `rgba(${c.r},${c.g},${c.b},${a})`;
}
function mixColor(h1, h2, t) {
  const a = hexToRgb(h1);
  const b = hexToRgb(h2);
  const to = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${to(a.r, b.r)}${to(a.g, b.g)}${to(a.b, b.b)}`;
}
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function wrapText(ctx, text, maxWidth) {
  const lines = [];
  for (const para of String(text || '').split('\n')) {
    const tokens = para.match(/[⺀-鿿＀-￯]|[^\s⺀-鿿＀-￯]+\s*|\s+/g) || [];
    let line = '';
    for (const tk of tokens) {
      const test = line + tk;
      if (ctx.measureText(test).width > maxWidth && line.trim()) {
        lines.push(line.trimEnd());
        line = tk.trimStart();
      } else {
        line = test;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

const CARD_TEMPLATES = [
  { id: 'light', label: '浅色简约' },
  { id: 'dark', label: '深色质感' },
  { id: 'cover', label: '封面大字' },
  { id: 'list', label: '要点清单' },
  { id: 'compare', label: '对比卡' },
  { id: 'quote', label: '金句卡' }
];
const IMAGE_SIZES = { xiaohongshu: '1024x1536', instagram: '1024x1024', x: '1536x1024', tiktok: '1024x1536' };

function relLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const f = (v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
function contrastInk(hex) {
  return relLuminance(hex) > 0.52 ? '#17130D' : '#FFFFFF';
}
function fitLines(ctx, text, maxW, maxLines, maxSize, minSize, weight, family) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  let lines = wrapText(ctx, text, maxW);
  let guard = 0;
  while (lines.length > maxLines && size > minSize && guard++ < 60) {
    size -= Math.max(1, size * 0.06);
    ctx.font = `${weight} ${size}px ${family}`;
    lines = wrapText(ctx, text, maxW);
  }
  return { size, lines: lines.slice(0, maxLines) };
}

async function drawCard(canvas, o) {
  const { width: W, height: H, brand, template, title, points, footer, bg } = o;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const c = brand?.colors || { bg: '#FBF4EE', ink: '#2B211B', accent: '#C96F5B' };
  const u = Math.min(W, H) / 100;
  const pad = u * 8;
  const sans = `"Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif`;
  const serif = `Georgia,"Times New Roman","Songti SC","SimSun",serif`;
  const zh = brand?.language !== 'en';
  const titleFont = zh ? sans : serif;
  const titleText = String(title || '').trim();
  const pointList = (points || []).map((p) => String(p || '').trim()).filter(Boolean).slice(0, 6);
  const footerText = footer || brand?.website || brand?.handle || '';
  const brandLabel = (brand?.name || '').toUpperCase();
  const footerBottom = (color, mutedColor) => {
    const fy = H - pad - u * 5;
    ctx.strokeStyle = rgba(color, 0.18);
    ctx.lineWidth = Math.max(1, u * 0.2);
    ctx.beginPath();
    ctx.moveTo(pad, fy);
    ctx.lineTo(W - pad, fy);
    ctx.stroke();
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillStyle = mutedColor;
    ctx.fillText(footerText, pad, fy + u * 2.4);
    if (brand?.handle && footerText !== brand.handle) {
      const hw = ctx.measureText(brand.handle).width;
      ctx.fillText(brand.handle, W - pad - hw, fy + u * 2.4);
    }
  };

  let bgImg = null;
  if (bg) {
    try {
      bgImg = await loadImage(bg);
    } catch {
      bgImg = null;
    }
  }
  const fillPhoto = (from, to) => {
    if (!bgImg) return;
    const s = Math.max(W / bgImg.width, H / bgImg.height);
    const dw = bgImg.width * s;
    const dh = bgImg.height * s;
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  /* ---------- 1/2. 浅色简约 & 深色质感（经典要点卡） ---------- */
  if (!template || template === 'light' || template === 'dark') {
    const dark = template === 'dark';
    const bgColor = dark ? c.ink : c.bg;
    const textColor = dark ? '#F8F3EB' : c.ink;
    const accent = dark ? mixColor(c.accent, '#FFFFFF', 0.42) : c.accent;
    const muted = dark ? rgba('#FFFFFF', 0.62) : rgba(c.ink, 0.55);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);
    if (dark) fillPhoto(rgba(c.ink, 0.5), rgba(c.ink, 0.9));
    else fillPhoto(rgba(c.bg, 0.8), rgba(c.bg, 0.95));

    ctx.fillStyle = accent;
    roundRect(ctx, pad, pad, u * 7, u * 1.1, u * 0.55);
    ctx.fill();
    ctx.fillStyle = muted;
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillText(brandLabel, pad, pad + u * 2.7);

    const fit = fitLines(ctx, titleText, W - pad * 2, 4, u * 9.6, u * 4.8, 700, titleFont);
    const titleSize = fit.size * (W > H * 1.4 ? 0.85 : 1);
    ctx.font = `700 ${titleSize}px ${titleFont}`;
    const titleLineH = titleSize * 1.3;
    let ty = pad + u * 12;
    ctx.fillStyle = textColor;
    for (const ln of fit.lines) {
      ctx.fillText(ln, pad, ty);
      ty += titleLineH;
    }
    ty += u * 3;
    ctx.fillStyle = accent;
    roundRect(ctx, pad, ty, u * 10, u * 0.7, u * 0.35);
    ctx.fill();
    ty += u * 0.7 + u * 7;

    const footerTop = H - pad - u * 8;
    const available = footerTop - ty;
    let pointSize = u * 4.2;
    const lineH = 1.55;
    const measurePoints = (size) => {
      ctx.font = `500 ${size}px ${sans}`;
      let h = 0;
      for (const p of pointList) h += wrapText(ctx, p, W - pad * 2 - u * 5).length * size * lineH + u * 3;
      return h;
    };
    while (pointSize > u * 2.9 && measurePoints(pointSize) > available) pointSize -= u * 0.2;
    ctx.font = `500 ${pointSize}px ${sans}`;
    let py = ty;
    for (const p of pointList) {
      const lines = wrapText(ctx, p, W - pad * 2 - u * 5);
      const blockH = lines.length * pointSize * lineH;
      if (py + blockH > footerTop + u * 2) break;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(pad + u * 1.3, py + pointSize * 0.55, pointSize * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = textColor;
      for (const ln of lines) {
        ctx.fillText(ln, pad + u * 4.4, py);
        py += pointSize * lineH;
      }
      py += u * 3;
    }
    footerBottom(textColor, muted);
    return;
  }

  /* ---------- 3. 封面大字 ---------- */
  if (template === 'cover') {
    const bgColor = c.accent;
    const textColor = contrastInk(c.accent);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);
    fillPhoto(rgba(bgColor, 0.74), rgba(bgColor, 0.94));
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillStyle = rgba(textColor, 0.85);
    ctx.fillText(brandLabel, pad, pad);
    ctx.fillStyle = rgba(textColor, 0.5);
    roundRect(ctx, pad, pad + u * 5.2, u * 8, u * 0.55, u * 0.28);
    ctx.fill();
    const fit = fitLines(ctx, titleText, W - pad * 2, 4, u * 13, u * 5.4, 800, titleFont);
    const lh = fit.size * 1.2;
    const blockH = fit.lines.length * lh;
    let ty = Math.max(pad + u * 14, (H - blockH) / 2 - u * 2);
    ctx.fillStyle = textColor;
    ctx.font = `800 ${fit.size}px ${titleFont}`;
    for (const ln of fit.lines) {
      ctx.fillText(ln, pad, ty);
      ty += lh;
    }
    if (pointList[0]) {
      ctx.font = `500 ${u * 3.9}px ${sans}`;
      ctx.fillStyle = rgba(textColor, 0.86);
      let sy = ty + u * 3;
      for (const ln of wrapText(ctx, pointList[0], W - pad * 2).slice(0, 2)) {
        ctx.fillText(ln, pad, sy);
        sy += u * 5.4;
      }
    }
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillStyle = rgba(textColor, 0.82);
    ctx.fillText(footerText, pad, H - pad - u * 3.2);
    if (brand?.handle && footerText !== brand.handle) {
      const hw = ctx.measureText(brand.handle).width;
      ctx.fillText(brand.handle, W - pad - hw, H - pad - u * 3.2);
    }
    return;
  }

  /* ---------- 4. 要点清单 ---------- */
  if (template === 'list') {
    const bgColor = c.bg;
    const textColor = c.ink;
    const accent = c.accent;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);
    fillPhoto(rgba(bgColor, 0.84), rgba(bgColor, 0.95));
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillStyle = rgba(textColor, 0.58);
    ctx.fillText(brandLabel, pad, pad);
    const fit = fitLines(ctx, titleText, W - pad * 2, 3, u * 9.4, u * 4.8, 700, titleFont);
    ctx.font = `700 ${fit.size}px ${titleFont}`;
    ctx.fillStyle = textColor;
    let ty = pad + u * 6.2;
    for (const ln of fit.lines) {
      ctx.fillText(ln, pad, ty);
      ty += fit.size * 1.28;
    }
    ctx.fillStyle = accent;
    roundRect(ctx, pad, ty + u * 1.4, u * 9, u * 0.6, u * 0.3);
    ctx.fill();
    ty += u * 0.6 + u * 5.8;
    const footerTop = H - pad - u * 9;
    const avail = footerTop - ty;
    const items = pointList;
    if (items.length) {
      const numInk = contrastInk(c.accent);
      const measure = (sz) => {
        const nd = sz * 1.5;
        const tx = pad + nd + u * 2.4;
        let h = 0;
        ctx.font = `500 ${sz}px ${sans}`;
        for (const p of items) h += Math.max(nd, wrapText(ctx, p, W - pad - tx).length * sz * 1.45) + u * 3.4;
        return h;
      };
      let itemSize = u * 4.4;
      while (itemSize > u * 2.8 && measure(itemSize) > avail) itemSize -= u * 0.15;
      const nd = itemSize * 1.5;
      const textX = pad + nd + u * 2.4;
      const maxW = W - pad - textX;
      let py = ty;
      items.forEach((p, i) => {
        ctx.font = `500 ${itemSize}px ${sans}`;
        const lines = wrapText(ctx, p, maxW);
        const textH = lines.length * itemSize * 1.45;
        const blockH = Math.max(nd, textH);
        if (py + blockH > footerTop + u * 2) return;
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(pad + nd / 2, py + nd / 2, nd / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = numInk;
        ctx.font = `700 ${itemSize * 0.85}px ${sans}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i + 1), pad + nd / 2, py + nd / 2 + itemSize * 0.04);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillStyle = textColor;
        ctx.font = `500 ${itemSize}px ${sans}`;
        let ly = py + (blockH - textH) / 2;
        for (const ln of lines) {
          ctx.fillText(ln, textX, ly);
          ly += itemSize * 1.45;
        }
        py += blockH + u * 3.4;
      });
    }
    footerBottom(textColor, rgba(c.ink, 0.55));
    return;
  }

  /* ---------- 5. 对比卡 ---------- */
  if (template === 'compare') {
    const bgColor = c.bg;
    const textColor = c.ink;
    const accent = c.accent;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);
    fillPhoto(rgba(bgColor, 0.88), rgba(bgColor, 0.96));
    ctx.font = `600 ${u * 3}px ${sans}`;
    ctx.fillStyle = rgba(textColor, 0.58);
    ctx.fillText(brandLabel, pad, pad);
    const fit = fitLines(ctx, titleText, W - pad * 2, 3, u * 8.6, u * 4.6, 700, titleFont);
    ctx.font = `700 ${fit.size}px ${titleFont}`;
    ctx.fillStyle = textColor;
    let ty = pad + u * 6.2;
    for (const ln of fit.lines) {
      ctx.fillText(ln, pad, ty);
      ty += fit.size * 1.28;
    }
    ty += u * 4.5;
    const footerTop = H - pad - u * 9;
    const gapX = u * 4;
    const colW = (W - pad * 2 - gapX) / 2;
    const colH = Math.max(u * 20, footerTop - ty - u * 2);
    const half = Math.ceil(pointList.length / 2);
    const leftPts = pointList.slice(0, half);
    const rightPts = pointList.slice(half);
    const accentInk = contrastInk(c.accent);
    const drawCol = (x, pts, header, fill, stroke, headColor, bodyColor) => {
      ctx.fillStyle = fill;
      roundRect(ctx, x, ty, colW, colH, u * 2);
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = Math.max(1, u * 0.2);
        roundRect(ctx, x, ty, colW, colH, u * 2);
        ctx.stroke();
      }
      ctx.fillStyle = headColor;
      ctx.font = `700 ${u * 3.2}px ${sans}`;
      ctx.fillText(header, x + u * 3.2, ty + u * 3.2);
      const list = pts.length ? pts : ['—'];
      const innerX = x + u * 3.2;
      const innerW = colW - u * 6.4;
      const bodyTop = ty + u * 8.4;
      const avail = colH - u * 11.5;
      const measure = (sz) => {
        ctx.font = `500 ${sz}px ${sans}`;
        let h = 0;
        for (const p of list) h += wrapText(ctx, p, innerW).length * sz * 1.45 + u * 2.2;
        return h;
      };
      let ps = u * 3.7;
      while (ps > u * 2.4 && measure(ps) > avail) ps -= u * 0.15;
      ctx.font = `500 ${ps}px ${sans}`;
      let py = bodyTop;
      for (const p of list) {
        ctx.fillStyle = bodyColor;
        for (const ln of wrapText(ctx, p, innerW)) {
          ctx.fillText(ln, innerX, py);
          py += ps * 1.45;
        }
        py += u * 2.2;
      }
    };
    drawCol(pad, leftPts, zh ? '之前' : 'Before', mixColor(c.bg, c.ink, 0.07), rgba(c.ink, 0.14), rgba(c.ink, 0.62), textColor);
    drawCol(pad + colW + gapX, rightPts, zh ? '现在' : 'After', accent, null, accentInk, accentInk);
    footerBottom(textColor, rgba(c.ink, 0.55));
    return;
  }

  /* ---------- 6. 金句卡 ---------- */
  const bgColor = c.ink;
  const textColor = '#F8F4EC';
  const accent = mixColor(c.accent, '#FFFFFF', 0.28);
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);
  fillPhoto(rgba(bgColor, 0.72), rgba(bgColor, 0.9));
  ctx.fillStyle = rgba(accent, 0.2);
  ctx.font = `700 ${u * 36}px Georgia, serif`;
  ctx.fillText('“', pad - u * 2, pad - u * 7);
  const maxW = W - pad * 2.6;
  const fit = fitLines(ctx, titleText, maxW, 6, u * 10.5, u * 4.6, 600, serif);
  const lh = fit.size * 1.42;
  const blockH = fit.lines.length * lh;
  let qy = Math.max(pad + u * 14, (H - blockH) / 2 - u * 4);
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.font = `600 ${fit.size}px ${serif}`;
  for (const ln of fit.lines) {
    ctx.fillText(ln, W / 2, qy);
    qy += lh;
  }
  ctx.fillStyle = accent;
  roundRect(ctx, W / 2 - u * 4, qy + u * 4, u * 8, u * 0.6, u * 0.3);
  ctx.fill();
  if (pointList[0]) {
    ctx.font = `500 ${u * 3.6}px ${sans}`;
    ctx.fillStyle = rgba('#FFFFFF', 0.74);
    let sy = qy + u * 8.5;
    for (const ln of wrapText(ctx, pointList[0], maxW).slice(0, 2)) {
      ctx.fillText(ln, W / 2, sy);
      sy += u * 5.2;
    }
  }
  ctx.font = `600 ${u * 3}px ${sans}`;
  ctx.fillStyle = rgba('#FFFFFF', 0.62);
  const foot = footerText + (brand?.handle && footerText !== brand.handle ? '  ·  ' + brand.handle : '');
  ctx.fillText(foot, W / 2, H - pad - u * 3.2);
  ctx.textAlign = 'left';
}

function defaultImagePrompt(post, brand) {
  const zh = brand?.language !== 'en';
  const idea = post.image_idea || post.title || '';
  if (zh) return `${idea}。真实生活摄影风格，自然光，干净构图，画面留白，不要出现任何文字和水印。`;
  return `${idea}. Editorial lifestyle photography, natural light, clean composition with negative space, no text, no watermark.`;
}

function openCardModal(post, brand, onSaved) {
  const it = post.image_text || {};
  const opts = {
    template: 'light',
    title: it.title || post.title || '',
    points: (it.points && it.points.length ? it.points : []).join('\n'),
    footer: brand?.website || brand?.handle || '',
    bg: post.image || ''
  };
  const [W, H] = PLATFORMS[post.platform]?.size || [1080, 1440];
  const canAiImage = !!(state.settings && state.settings.hasImageKey && state.settings.imageBaseUrl && state.settings.imageModel);

  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal modal-wide">
      <div class="modal-head">
        <h2>生成配图卡 <span class="badge plat-${post.platform}">${platformLabel(post.platform)}</span></h2>
        <button class="modal-close" type="button">✕</button>
      </div>
      <div class="card-modal-grid">
        <div class="canvas-wrap"><canvas id="card-canvas"></canvas></div>
        <div class="card-controls">
          <div class="field">
            <label>模板</label>
            <div class="seg seg-3" id="cm-template">
              ${CARD_TEMPLATES.map((t) => `<button type="button" data-tpl="${t.id}" class="${t.id === opts.template ? 'active' : ''}">${t.label}</button>`).join('')}
            </div>
          </div>
          <div class="field"><label>主标题</label><input class="input" id="cm-title" value="${esc(opts.title)}"></div>
          <div class="field"><label>要点（每行一条，最多 6 条）</label><textarea class="textarea" id="cm-points" rows="5">${esc(opts.points)}</textarea></div>
          <div class="field"><label>底部文字（账号 / 网址）</label><input class="input" id="cm-footer" value="${esc(opts.footer)}"></div>
          <div class="field">
            <label>背景图（可选，用真实照片更亲切）</label>
            <div style="display:flex;gap:8px">
              <label class="btn btn-ghost btn-sm file-btn" style="flex:1">选择图片<input type="file" id="cm-bg-file" accept="image/*"></label>
              <button class="btn btn-ghost btn-sm" id="cm-bg-clear" type="button">清除背景</button>
            </div>
          </div>
          <div class="field ai-bg-field">
            <label>AI 生成背景图（可选，生图接口）</label>
            ${
              canAiImage
                ? `<textarea class="textarea ai-prompt" id="cm-ai-prompt" rows="3">${esc(defaultImagePrompt(post, brand))}</textarea>
                   <button class="btn btn-ghost btn-sm" id="cm-ai-bg" type="button">生成背景图</button>
                   <span class="hint" id="cm-ai-status">只用 AI 生成底图，文字由模板叠加</span>`
                : `<div class="hint">还没有配置生图接口。<a href="#/settings" data-close style="color:var(--accent-text);text-decoration:underline">去设置 → 生图接口</a> 配置后可以一键生成背景图。</div>`
            }
          </div>
          <div class="hint">尺寸：${W}×${H}px · 文字会自动换行</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-primary" id="cm-download" type="button" style="flex:1">下载 PNG</button>
            <button class="btn btn-ghost" id="cm-save" type="button">存为内容配图</button>
          </div>
          <button class="btn btn-soft btn-block" id="cm-share" type="button" hidden>分享 / 保存到相册</button>
        </div>
      </div>
    </div>
  </div>`);

  const $ = (sel) => backdrop.querySelector(sel);
  const canvas = $('#card-canvas');
  let drawTimer = null;
  const redraw = () => {
    clearTimeout(drawTimer);
    drawTimer = setTimeout(() => {
      drawCard(canvas, {
        width: W,
        height: H,
        brand,
        template: opts.template,
        title: opts.title,
        points: opts.points
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        footer: opts.footer,
        bg: opts.bg
      });
    }, 60);
  };
  redraw();

  $('#cm-title').addEventListener('input', (e) => {
    opts.title = e.target.value;
    redraw();
  });
  $('#cm-points').addEventListener('input', (e) => {
    opts.points = e.target.value;
    redraw();
  });
  $('#cm-footer').addEventListener('input', (e) => {
    opts.footer = e.target.value;
    redraw();
  });
  $('#cm-template').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tpl]');
    if (!btn) return;
    opts.template = btn.dataset.tpl;
    backdrop.querySelectorAll('#cm-template button').forEach((b) => b.classList.toggle('active', b === btn));
    redraw();
  });
  $('#cm-bg-file').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      toast('图片太大了，请选择 12MB 以内的图片', 'err');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      opts.bg = reader.result;
      redraw();
    };
    reader.readAsDataURL(file);
  });
  $('#cm-bg-clear').addEventListener('click', () => {
    opts.bg = '';
    redraw();
  });
  const aiBgBtn = $('#cm-ai-bg');
  if (aiBgBtn) {
    aiBgBtn.addEventListener('click', async () => {
      const prompt = $('#cm-ai-prompt').value.trim();
      if (!prompt) {
        toast('请先填写画面描述', 'err');
        return;
      }
      const status = $('#cm-ai-status');
      aiBgBtn.disabled = true;
      aiBgBtn.textContent = '生成中…';
      status.textContent = '正在调用生图接口，通常需要 10-40 秒…';
      try {
        const res = await api('/api/image/generate', {
          method: 'POST',
          body: { prompt, size: IMAGE_SIZES[post.platform] || '1024x1024' }
        });
        opts.bg = res.url;
        redraw();
        status.textContent = '已生成背景图，可继续调整文字或换模板';
        toast('背景图已生成');
      } catch (e) {
        status.textContent = '生成失败';
        toast(e.message, 'err');
      } finally {
        aiBgBtn.disabled = false;
        aiBgBtn.textContent = '生成背景图';
      }
    });
  }
  $('#cm-download').addEventListener('click', () => {
    canvas.toBlob((blob) => {
      if (!blob) {
        toast('导出失败，请重试', 'err');
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `card-${post.platform}-${post.date}-${post.id}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }, 'image/png');
  });
  $('#cm-save').addEventListener('click', async () => {
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const { post: updated } = await api(`/api/posts/${post.id}`, { method: 'PUT', body: { image: dataUrl } });
      post.image = updated.image;
      toast('已保存为内容配图');
      onSaved && onSaved(updated.image);
    } catch (e) {
      toast(e.message, 'err');
    }
  });

  // 手机上支持直接调起系统分享 / 保存到相册
  const shareBtn = $('#cm-share');
  let canShareFiles = false;
  try {
    canShareFiles =
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [new File([new Blob()], 'card.png', { type: 'image/png' })] });
  } catch {
    canShareFiles = false;
  }
  if (canShareFiles) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', () => {
      const blob = dataUrlToBlob(canvas.toDataURL('image/png'));
      const file = new File([blob], `card-${post.platform}-${post.date}-${post.id}.png`, { type: 'image/png' });
      navigator.share({ files: [file], title: post.title || '配图卡' }).catch((e) => {
        if (e && e.name !== 'AbortError') toast('分享失败：' + (e.message || e), 'err');
      });
    });
  }
}

/* ---------------- 批量出图 ---------------- */

async function renderCardToPost(post, brand, template) {
  const it = post.image_text || {};
  const [W, H] = PLATFORMS[post.platform]?.size || [1080, 1440];
  const canvas = document.createElement('canvas');
  await drawCard(canvas, {
    width: W,
    height: H,
    brand,
    template,
    title: it.title || post.title || '',
    points: it.points || [],
    footer: brand?.website || brand?.handle || '',
    bg: ''
  });
  return canvas.toDataURL('image/png');
}

function openBatchModal(posts, onDone) {
  const list = (posts || []).slice();
  if (!list.length) {
    toast('还没有可以出图的内容', 'err');
    return;
  }
  let template = 'light';
  let busy = false;
  const generated = [];
  const backdrop = openModal(`
  <div class="modal-backdrop">
    <div class="modal modal-wide" style="max-width:880px">
      <div class="modal-head"><h2>批量出图 <span class="badge blue">${list.length} 条内容</span></h2><button class="modal-close" type="button">✕</button></div>
      <div class="batch-top">
        <div class="field" style="flex:1;min-width:260px">
          <label>模板（全部使用同一套模板）</label>
          <div class="seg seg-3" id="bm-template">
            ${CARD_TEMPLATES.map((t) => `<button type="button" data-tpl="${t.id}" class="${t.id === template ? 'active' : ''}">${t.label}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="batch-list" id="bm-list">
        ${list
          .map(
            (p) => `<label class="batch-row">
          <input type="checkbox" data-post="${p.id}" checked>
          <span class="badge plat-${p.platform}">${platformLabel(p.platform)}</span>
          <span class="batch-title">${esc(p.title || '(无标题)')}</span>
          <span class="batch-date mono">${esc(p.date)}</span>
        </label>`
          )
          .join('')}
      </div>
      <div class="batch-preview" id="bm-preview"></div>
      <div class="modal-actions" style="align-items:center;justify-content:space-between;flex-wrap:wrap">
        <span class="hint" id="bm-status">选择模板后点击「生成并保存」，会按各平台尺寸自动出图并保存到内容里。</span>
        <span style="display:flex;gap:8px">
          <button class="btn btn-ghost" id="bm-download" type="button" hidden>全部下载</button>
          <button class="btn btn-primary" id="bm-run" type="button">生成并保存</button>
        </span>
      </div>
    </div>
  </div>`);
  const $ = (sel) => backdrop.querySelector(sel);
  $('#bm-template').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-tpl]');
    if (!btn || busy) return;
    template = btn.dataset.tpl;
    backdrop.querySelectorAll('#bm-template button').forEach((b) => b.classList.toggle('active', b === btn));
  });
  const dlBtn = $('#bm-download');
  dlBtn.addEventListener('click', () => {
    generated.forEach((g, i) => {
      setTimeout(() => {
        const a = document.createElement('a');
        a.href = g.dataUrl;
        a.download = `card-${g.post.platform}-${g.post.date}-${g.post.id}.png`;
        a.click();
      }, i * 350);
    });
  });
  $('#bm-run').addEventListener('click', async () => {
    if (busy) return;
    const ids = [...backdrop.querySelectorAll('#bm-list input:checked')].map((cb) => Number(cb.dataset.post));
    const targets = list.filter((p) => ids.includes(p.id));
    if (!targets.length) {
      toast('请至少勾选一条内容', 'err');
      return;
    }
    busy = true;
    const runBtn = $('#bm-run');
    const status = $('#bm-status');
    runBtn.disabled = true;
    generated.length = 0;
    $('#bm-preview').innerHTML = '';
    dlBtn.hidden = true;
    try {
      for (let i = 0; i < targets.length; i++) {
        const p = targets[i];
        status.textContent = `正在生成 ${i + 1} / ${targets.length}…`;
        runBtn.textContent = `生成中 ${i + 1}/${targets.length}`;
        const brand = state.brands.find((b) => b.id === p.brand);
        const dataUrl = await renderCardToPost(p, brand, template);
        const { url } = await api('/api/upload', { method: 'POST', body: { dataUrl } });
        const { post: updated } = await api(`/api/posts/${p.id}`, { method: 'PUT', body: { image: url } });
        p.image = updated.image;
        generated.push({ post: p, dataUrl, url });
        const thumb = document.createElement('div');
        thumb.className = 'batch-thumb';
        thumb.innerHTML = `<img src="${dataUrl}" alt=""><span>${esc(p.title || '')}</span>`;
        $('#bm-preview').appendChild(thumb);
      }
      status.textContent = `已完成 ${targets.length} 条配图，并保存到内容里。`;
      dlBtn.hidden = false;
      toast(`已生成 ${targets.length} 张配图`);
      onDone && onDone();
    } catch (e) {
      status.textContent = '生成失败：' + e.message;
      toast(e.message, 'err');
    } finally {
      busy = false;
      runBtn.disabled = false;
      runBtn.textContent = '生成并保存';
    }
  });
}

/* ---------------- 启动 ---------------- */

init();
