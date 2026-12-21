/* 浏览器自动化发布（实验性）：启动本机 Chrome，通过 CDP 操作平台创作者页面。
   小红书 → 自动填入图文并暂存草稿；Instagram / TikTok → 尝试自动上传并发布。
   首次使用需要在弹出的浏览器窗口里手动登录，登录状态保存在 data/browser-profile。 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { DATA_DIR, UPLOAD_DIR } = require('./db');

const DEBUG_PORT = Number(process.env.SUNHWA_BROWSER_PORT) || 9222;
const PROFILE_DIR = path.join(DATA_DIR, 'browser-profile');
const BASE = `http://127.0.0.1:${DEBUG_PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const local = process.env.LOCALAPPDATA || '';
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    local ? path.join(local, 'Google/Chrome/Application/chrome.exe') : '',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {}
  }
  return null;
}

async function getVersion() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 1500);
  try {
    const res = await fetch(`${BASE}/json/version`, { signal: ctrl.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function ensureBrowser() {
  let ver = await getVersion();
  if (ver) return ver;
  const exe = findChrome();
  if (!exe) throw new Error('没有找到 Chrome 或 Edge 浏览器，请先安装 Chrome，或改用「半自动发布」。');
  fs.mkdirSync(PROFILE_DIR, { recursive: true });
  const args = [
    `--remote-debugging-port=${DEBUG_PORT}`,
    `--user-data-dir=${PROFILE_DIR}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-features=Translate,OptimizationHints',
    '--window-size=1280,920',
    ...(process.env.SUNHWA_BROWSER_HEADLESS === '1' ? ['--headless=new'] : []),
    'about:blank'
  ];
  const child = spawn(exe, args, { detached: true, stdio: 'ignore' });
  child.unref();
  for (let i = 0; i < 60; i++) {
    await sleep(300);
    ver = await getVersion();
    if (ver) return ver;
  }
  throw new Error('浏览器启动失败或超时，请检查是否有 Chrome 窗口被系统拦截。');
}

class Tab {
  constructor(ws) {
    this.ws = ws;
    this.seq = 0;
    this.pending = new Map();
    ws.addEventListener('message', (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (msg.id && this.pending.has(msg.id)) {
        const p = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || '浏览器操作失败'));
        else p.resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.seq;
      this.pending.set(id, { resolve, reject });
      try {
        this.ws.send(JSON.stringify({ id, method, params }));
      } catch (e) {
        this.pending.delete(id);
        reject(e);
      }
    });
  }
  async eval(expression) {
    const r = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text || '页面脚本执行失败');
    return r.result ? r.result.value : undefined;
  }
  async waitFor(expression, timeoutMs = 10000, interval = 350) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      try {
        if (await this.eval(expression)) return true;
      } catch {}
      await sleep(interval);
    }
    return false;
  }
  async goto(url, waitMs = 3500) {
    try {
      await this.send('Page.navigate', { url });
    } catch {}
    await sleep(900);
    await this.waitFor(`document.readyState === 'complete'`, 15000);
    await sleep(Math.max(0, waitMs - 900));
  }
  async setFile(selector, filePath) {
    await this.send('DOM.enable');
    const { root } = await this.send('DOM.getDocument', { depth: 0 });
    const { nodeId } = await this.send('DOM.querySelector', { nodeId: root.nodeId, selector });
    if (!nodeId) throw new Error('没有找到文件上传输入框');
    await this.send('DOM.setFileInputFiles', { files: [filePath], nodeId });
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

async function openTab(url) {
  let target;
  try {
    const res = await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' });
    if (!res.ok) throw new Error('PUT 失败');
    target = await res.json();
  } catch {
    const res = await fetch(`${BASE}/json/new?${encodeURIComponent(url)}`);
    target = await res.json();
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', () => reject(new Error('无法连接到浏览器标签页')), { once: true });
  });
  const tab = new Tab(ws);
  await tab.send('Page.enable');
  await tab.send('Runtime.enable');
  try {
    await fetch(`${BASE}/json/activate/${target.id}`);
  } catch {}
  await sleep(1200);
  return tab;
}

/* ---------------- 页面内执行脚本片段 ---------------- */

function clickTextExpr(texts) {
  return `(() => {
    const texts = ${JSON.stringify(texts)};
    const cands = [...document.querySelectorAll('button, [role="button"], a')];
    let el = cands.find((e) => texts.some((t) => (e.textContent || '').trim() === t))
      || cands.find((e) => texts.some((t) => (e.textContent || '').trim().includes(t)));
    if (!el) {
      const leaf = [...document.querySelectorAll('span, div')].find((e) => e.children.length === 0 && texts.some((t) => (e.textContent || '').trim() === t));
      if (leaf) el = leaf.closest('button, [role="button"], a') || leaf;
    }
    if (!el) return '';
    if (el.disabled) return '';
    el.click();
    return (el.textContent || '').trim().slice(0, 30);
  })()`;
}

function fillFieldExpr(selectors, value) {
  return `(() => {
    const sels = ${JSON.stringify(selectors)};
    const value = ${JSON.stringify(value)};
    for (const s of sels) {
      const el = document.querySelector(s);
      if (!el) continue;
      el.focus();
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(el);
        sel.removeAllRanges();
        sel.addRange(range);
        let ok = false;
        try { ok = document.execCommand('insertText', false, value); } catch {}
        if (!ok) {
          el.innerText = value;
          el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: value }));
        } else {
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      return s;
    }
    return '';
  })()`;
}

function resolvePostImage(post) {
  if (!post || !post.image || !String(post.image).startsWith('/uploads/')) return null;
  const p = path.join(UPLOAD_DIR, path.basename(post.image));
  try {
    return fs.existsSync(p) ? p : null;
  } catch {
    return null;
  }
}

function composePostText(post) {
  const tags = (post.hashtags || [])
    .map((h) => '#' + String(h).replace(/^#+/, '').trim())
    .filter((h) => h !== '#')
    .join(' ');
  return [String(post.body || '').trim(), tags].filter(Boolean).join('\n\n');
}

function pageStateExpr() {
  return `(() => ({ url: location.href, text: (document.body && document.body.innerText || '').slice(0, 1200) }))()`;
}

/* ---------------- 小红书：自动填入图文并暂存草稿 ---------------- */

async function publishXiaohongshu(post) {
  const imagePath = resolvePostImage(post);
  if (!imagePath) {
    return { ok: false, message: '这条内容还没有配图。小红书图文笔记需要图片，请先点「生成配图」保存后再发布。' };
  }
  await ensureBrowser();
  const tab = await openTab('about:blank');
  const steps = [];
  await tab.goto('https://creator.xiaohongshu.com/publish/publish?source=official', 4000);
  const loginExpr = `/login/i.test(location.href) || /扫码登录|手机号登录|验证码登录|登录创作服务平台/.test(document.body && document.body.innerText || '')`;
  await tab.waitFor(`(${loginExpr}) || !!document.querySelector('input[type="file"]')`, 6000);
  let state = await tab.eval(pageStateExpr());
  if (/login/i.test(state.url) || /扫码登录|手机号登录|验证码登录|登录创作服务平台/.test(state.text)) {
    return { ok: false, needsLogin: true, message: '请在弹出的 Chrome 窗口里登录小红书创作者中心，登录成功后再点一次「打开浏览器 · 自动存草稿」。', steps };
  }
  steps.push('已打开小红书创作者中心');
  const tabClicked = await tab.eval(clickTextExpr(['上传图文', '图文']));
  if (tabClicked) {
    steps.push('已切换到「' + tabClicked + '」');
    await sleep(1200);
  }
  if (!(await tab.waitFor(`!!document.querySelector('input[type="file"]')`, 9000))) {
    await tab.waitFor(loginExpr, 2500);
    state = await tab.eval(pageStateExpr());
    if (/login/i.test(state.url) || /扫码登录|手机号登录|验证码登录|登录创作服务平台/.test(state.text)) {
      return { ok: false, needsLogin: true, message: '请在弹出的 Chrome 窗口里登录小红书创作者中心，登录成功后再点一次「打开浏览器 · 自动存草稿」。', steps };
    }
    return { ok: false, message: '没有找到图片上传入口（页面可能改版）。请在已打开的浏览器窗口中手动上传，或使用半自动发布。', steps };
  }
  await tab.setFile('input[type="file"]', imagePath);
  steps.push('已选择配图：' + path.basename(imagePath));
  await sleep(4500);

  const title = String((post.image_text && post.image_text.title) || post.title || '').slice(0, 20);
  const titleSel = await tab.eval(
    fillFieldExpr(['input[placeholder*="标题"]', 'input.d-text', '.d-input input', 'input[type="text"]'], title)
  );
  if (titleSel) steps.push('已填写标题');
  await sleep(700);

  const text = composePostText(post);
  const bodySel = await tab.eval(fillFieldExpr(['.ql-editor', '[contenteditable="true"]', '.tiptap', '.ProseMirror'], text));
  if (bodySel) steps.push('已填写正文和标签');
  await sleep(1200);

  const saved = await tab.eval(clickTextExpr(['暂存离开', '存草稿', '保存草稿']));
  if (saved) {
    steps.push('已点击「' + saved + '」');
    await sleep(1200);
    const confirmed = await tab.eval(clickTextExpr(['确定', '确认', '暂存']));
    if (confirmed) steps.push('已确认「' + confirmed + '」');
    await sleep(1500);
    return { ok: true, message: '已自动填写并暂存到小红书草稿箱，请到浏览器窗口确认后发布。', steps };
  }
  return { ok: false, message: '内容已填入，但没找到「暂存离开」按钮（页面可能改版）。请在浏览器窗口中手动保存草稿。', steps };
}

/* ---------------- Instagram：自动上传图片并尝试发布 ---------------- */

async function publishInstagram(post) {
  const imagePath = resolvePostImage(post);
  if (!imagePath) return { ok: false, message: '这条内容还没有配图，请先生成配图再发布。' };
  await ensureBrowser();
  const tab = await openTab('about:blank');
  const steps = [];
  await tab.goto('https://www.instagram.com/', 4000);
  const loginExpr = `/accounts\\/login/i.test(location.href) || /Forgot password|忘记密码|Log in to Instagram|登录 Instagram/.test(document.body && document.body.innerText || '')`;
  await tab.waitFor(`(${loginExpr}) || !!document.querySelector('[aria-label="New post"], [aria-label="新帖子"]')`, 5000);
  const state = await tab.eval(pageStateExpr());
  if (/accounts\/login/.test(state.url) || /Forgot password|忘记密码|Log in to Instagram|登录 Instagram/.test(state.text)) {
    return { ok: false, needsLogin: true, message: '请在弹出的 Chrome 窗口里登录 Instagram，登录成功后再点一次「打开浏览器 · 自动发布」。', steps };
  }
  steps.push('已打开 Instagram');
  const newClicked = await tab.eval(`(() => {
    const el = document.querySelector('[aria-label="New post"], [aria-label="新帖子"], [aria-label="Create"], svg[aria-label="New post"]');
    if (!el) return false;
    (el.closest('a, button, div[role="button"]') || el).click();
    return true;
  })()`);
  if (!newClicked) {
    return { ok: false, message: '没有找到「新建帖子」入口（页面可能改版）。请在浏览器窗口中手动上传，或使用半自动发布。', steps };
  }
  await sleep(1800);
  if (!(await tab.waitFor(`!!document.querySelector('input[type="file"]')`, 5000))) {
    await tab.eval(clickTextExpr(['Select from computer', '从电脑中选择', '从电脑选择']));
    await sleep(1200);
  }
  if (!(await tab.waitFor(`!!document.querySelector('input[type="file"]')`, 5000))) {
    return { ok: false, message: '没有找到图片上传入口，请在浏览器窗口中手动完成。', steps };
  }
  await tab.setFile('input[type="file"]', imagePath);
  steps.push('已选择配图');
  await sleep(3500);
  await tab.eval(clickTextExpr(['Next', '下一步']));
  await sleep(1800);
  await tab.eval(clickTextExpr(['Next', '下一步']));
  await sleep(2200);
  const text = composePostText(post).slice(0, 2200);
  const filled = await tab.eval(fillFieldExpr(['div[contenteditable="true"]', 'textarea[aria-label*="caption" i]', 'textarea'], text));
  if (filled) steps.push('已填写文案和标签');
  await sleep(1000);
  const shared = await tab.eval(clickTextExpr(['Share', '分享']));
  if (shared) {
    steps.push('已点击「' + shared + '」');
    await sleep(3000);
    return { ok: true, message: '已在 Instagram 浏览器窗口自动填写并点击发布，请到窗口确认发布结果。', steps };
  }
  return { ok: false, message: '内容已填入，但没找到「Share / 分享」按钮，请在浏览器窗口中手动点击发布。', steps };
}

/* ---------------- TikTok：自动上传并尝试发布 ---------------- */

async function publishTiktok(post) {
  const imagePath = resolvePostImage(post);
  if (!imagePath) return { ok: false, message: '这条内容还没有配图/封面，请先生成配图再发布。' };
  await ensureBrowser();
  const tab = await openTab('about:blank');
  const steps = [];
  await tab.goto('https://www.tiktok.com/tiktokstudio/upload?from=upload', 4500);
  const loginExpr = `/\\/login/.test(location.href) || (/Log in|登录/.test(document.body && document.body.innerText || '') && /Sign up|注册/.test(document.body && document.body.innerText || ''))`;
  await tab.waitFor(`(${loginExpr}) || !!document.querySelector('input[type="file"]')`, 5000);
  const state = await tab.eval(pageStateExpr());
  if (/\/login/.test(state.url) || (/Log in|登录/.test(state.text) && /Sign up|注册/.test(state.text))) {
    return { ok: false, needsLogin: true, message: '请在弹出的 Chrome 窗口里登录 TikTok，登录成功后再点一次「打开浏览器 · 自动发布」。', steps };
  }
  steps.push('已打开 TikTok Studio 上传页');
  if (!(await tab.waitFor(`!!document.querySelector('input[type="file"]')`, 9000))) {
    return { ok: false, message: '没有找到上传入口（页面可能改版）。请在浏览器窗口中手动上传，或使用半自动发布。', steps };
  }
  await tab.setFile('input[type="file"]', imagePath);
  steps.push('已选择文件：' + path.basename(imagePath));
  await sleep(5500);
  const text = composePostText(post).slice(0, 2200);
  const filled = await tab.eval(fillFieldExpr(['.public-DraftEditor-content', '[contenteditable="true"]', 'div[role="textbox"]', 'textarea'], text));
  if (filled) steps.push('已填写文案和标签');
  await sleep(1200);
  const posted = await tab.eval(clickTextExpr(['Post', '发布', 'Publish']));
  if (posted) {
    steps.push('已点击「' + posted + '」');
    await sleep(3000);
    return { ok: true, message: '已在 TikTok 浏览器窗口自动填写并点击发布，请到窗口确认发布结果。', steps };
  }
  return { ok: false, message: '内容已填入，但没找到「Post / 发布」按钮，请在浏览器窗口中手动点击发布。', steps };
}

async function publishToBrowser(post) {
  if (post.platform === 'xiaohongshu') return publishXiaohongshu(post);
  if (post.platform === 'instagram') return publishInstagram(post);
  if (post.platform === 'tiktok') return publishTiktok(post);
  throw new Error('这个平台暂不支持浏览器自动发布，请使用半自动发布。');
}

module.exports = { publishToBrowser, findChrome, resolvePostImage };
