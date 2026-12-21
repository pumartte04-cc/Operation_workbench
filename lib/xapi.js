/* X（Twitter）官方 API v2 发布：OAuth 1.0a 用户上下文签名，支持文字 + 图片 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ai = require('./ai');

function enc(s) {
  return encodeURIComponent(String(s)).replace(/[!'()*]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase());
}

function getCreds() {
  const s = ai.getSettings();
  const creds = {
    consumerKey: s.xConsumerKey || '',
    consumerSecret: s.xConsumerSecret || '',
    accessToken: s.xAccessToken || '',
    accessTokenSecret: s.xAccessTokenSecret || ''
  };
  if (!creds.consumerKey || !creds.consumerSecret || !creds.accessToken || !creds.accessTokenSecret) {
    throw new Error('还没有配置 X API 凭证，请到「设置 → 自动发布 · X 官方 API」填写。');
  }
  return creds;
}

/* OAuth 1.0a HMAC-SHA256 签名（JSON 请求体不参与签名，只签 oauth 参数） */
function oauthHeader(method, url, creds, extraParams = {}) {
  const oauth = {
    oauth_consumer_key: creds.consumerKey,
    oauth_nonce: crypto.randomBytes(16).toString('hex'),
    oauth_signature_method: 'HMAC-SHA256',
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: creds.accessToken,
    oauth_version: '1.0'
  };
  const params = { ...oauth, ...extraParams };
  const paramString = Object.keys(params)
    .sort()
    .map((k) => `${enc(k)}=${enc(params[k])}`)
    .join('&');
  const base = `${method.toUpperCase()}&${enc(url)}&${enc(paramString)}`;
  const key = `${enc(creds.consumerSecret)}&${enc(creds.accessTokenSecret)}`;
  const signature = crypto.createHmac('sha256', key).update(base).digest('base64');
  const headerParams = { ...oauth, oauth_signature: signature };
  return (
    'OAuth ' +
    Object.keys(headerParams)
      .sort()
      .map((k) => `${enc(k)}="${enc(headerParams[k])}"`)
      .join(', ')
  );
}

function parseXError(text) {
  try {
    const j = JSON.parse(text);
    const parts = [];
    if (j.title) parts.push(j.title);
    if (j.detail) parts.push(j.detail);
    if (Array.isArray(j.errors)) parts.push(...j.errors.map((e) => e.message || e.detail || '').filter(Boolean));
    if (j.error) parts.push(typeof j.error === 'string' ? j.error : j.error.message || '');
    if (parts.length) return parts.join('；').slice(0, 300);
  } catch {}
  return String(text || '').slice(0, 300) || '未知错误';
}

async function verifyCredentials() {
  const creds = getCreds();
  const url = 'https://api.twitter.com/2/users/me';
  const res = await fetch(url, { headers: { Authorization: oauthHeader('GET', url, creds) } });
  const text = await res.text();
  if (!res.ok) throw new Error(`X 凭证验证失败（${res.status}）：${parseXError(text)}`);
  let j = {};
  try {
    j = JSON.parse(text);
  } catch {}
  return { username: j.data?.username || '', name: j.data?.name || '' };
}

async function uploadMedia(creds, imagePath) {
  const buf = fs.readFileSync(imagePath);
  const ext = path.extname(imagePath).toLowerCase();
  const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png';
  const form = new FormData();
  form.append('media', new Blob([buf], { type: mime }), path.basename(imagePath));
  const url = 'https://upload.twitter.com/1.1/media/upload.json';
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: oauthHeader('POST', url, creds) },
    body: form
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`X 媒体上传失败（${res.status}）：${parseXError(text)}`);
  let j = {};
  try {
    j = JSON.parse(text);
  } catch {}
  const id = j.media_id_string || (j.media_id ? String(j.media_id) : '');
  if (!id) throw new Error('X 媒体上传没有返回 media_id');
  return id;
}

async function publishTweet({ text, imagePath }) {
  const creds = getCreds();
  if (!String(text || '').trim()) throw new Error('推文内容为空');
  let mediaId = '';
  if (imagePath && fs.existsSync(imagePath)) {
    mediaId = await uploadMedia(creds, imagePath);
  }
  const url = 'https://api.twitter.com/2/tweets';
  const payload = { text };
  if (mediaId) payload.media = { media_ids: [mediaId] };
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: oauthHeader('POST', url, creds),
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  const resText = await res.text();
  if (!res.ok) throw new Error(`X 发布失败（${res.status}）：${parseXError(resText)}`);
  let j = {};
  try {
    j = JSON.parse(resText);
  } catch {}
  const id = j.data?.id || '';
  return { id, url: id ? `https://x.com/i/web/status/${id}` : 'https://x.com/', mediaId };
}

module.exports = { publishTweet, verifyCredentials };
