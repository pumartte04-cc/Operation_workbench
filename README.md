# Sunhwa 运营工作台

一个本地运行、零依赖的网页工作台：记录想法和素材，规划每周内容，每天生成小红书 / Instagram / X / TikTok 的运营文案和配图卡，并完成「热点选题 → 内容生成 → 发布 → 线索跟进 → 数据周报」的运营闭环。

服务端只依赖 Node.js 内置模块（`node:http`、`node:sqlite` 等），前端是原生 HTML/CSS/JS，无需构建。

## 启动

需要 Node.js 22+（推荐 Node 24）。

```bash
npm start
```

或双击 `start.bat`。然后访问：<http://localhost:5178>

- 手机和电脑连同一个 Wi-Fi，点右上角「手机访问」扫码即可打开；支持添加到主屏幕（PWA）。
- 首次启动会自动创建 `data/` 目录和空数据库。代码仓库不包含任何人设或业务数据，每个人接入 AI 后创建自己的账号人设。

## 首次使用

1. 打开页面后会看到「开始使用」引导，先到「设置」接入 AI 接口（任意 OpenAI 兼容接口）。
2. 进入「品牌人设」创建账号：写下你的业务方向，点「✨ AI 帮我生成人设」，AI 会生成人设、受众、语气、内容栏目、CTA 和语气样例，检查修改后保存；也可以手动填写。
3. 创建人设后回到「今日产出」，写下今天做了什么即可生成文案与配图卡。

## 功能

| 模块 | 说明 |
| --- | --- |
| 今日产出 | 选品牌和平台 → 写今日简报 → 引用素材 → 生成文案；支持 6 套卡片模板生成配图、批量出图、AI 背景图 |
| 内容计划 | 周日到周六的周计划，AI 自动排期（优先使用选题库），可拖拽改日期、编辑、删除，一键「去创作」 |
| 热点 | 抓取头条热榜、百度热搜、抖音热榜、B站热搜、36氪快讯、钛媒体、爱范儿、少数派、TechCrunch，按「创业与搞钱 / 科技与 AI / 生活与女性成长」分类，每 30 分钟自动刷新，可一键生成或存为选题 |
| 快速记录 | 手机端优先的想法 / 素材 / 链接 / 照片快速入库 |
| 素材库 | 想法、素材、资料、链接、图片、选题统一管理，按品牌和类型筛选 |
| 内容日历 | 按日期查看内容，记录曝光 / 点赞 / 收藏 / 评论 / 私信 / 咨询数据，一键复制、发布、记线索 |
| 获客线索 | 线索登记与跟进状态（新线索 / 已联系 / 已报价 / 已成交 / 已流失）、跟进提醒；数据周报自动汇总内容表现、线索来源并支持复制 |
| 品牌人设 | 自由新增 / 编辑多个品牌账号；接入 AI 后可根据业务描述一键生成完整人设（人设、受众、语气、栏目、CTA、语气样例），也可手动填写 |
| 自动发布 | 半自动（复制文案 + 下载配图 + 打开平台发布页 + 标记已发布）；全自动支持 X 官方 API 和小红书 / Instagram / TikTok 浏览器自动化（实验性） |
| 设置 | 文字 AI 接口、独立生图接口、X API 凭证、手机访问二维码 |
| 主题 | 暗色为主（#121212 + 香槟金），可切换浅色（淡紫） |

## 首次配置

1. **文字 AI**（设置 → 文字接口）：任意 OpenAI 兼容接口（DeepSeek、OpenAI、Moonshot、通义千问等）。不配置也能用，但只会生成离线模板草稿。
2. **生图接口**（设置 → 生图接口，可选）：OpenAI 兼容的 `/images/generations`，内置火山方舟（豆包 Seedream）和硅基流动（Flux）预设。
3. **X 自动发布**（设置 → 自动发布 · X 官方 API，可选）：填写 Consumer Key/Secret 与 Access Token/Secret，可测试凭证。
4. **小红书 / Instagram / TikTok 浏览器自动化**（可选）：首次发布时自动打开本机 Chrome，在弹出的窗口里登录对应平台即可，登录状态保存在本机 `data/browser-profile`。

也可以设置环境变量：`AI_BASE_URL`、`AI_API_KEY`、`AI_MODEL`、`IMAGE_BASE_URL`、`IMAGE_API_KEY`、`IMAGE_MODEL`、`X_CONSUMER_KEY`、`X_CONSUMER_SECRET`、`X_ACCESS_TOKEN`、`X_ACCESS_TOKEN_SECRET`、`PORT`、`CHROME_PATH`。

## 目录说明

```
server.js           本地 HTTP 服务 + API 路由（零依赖）
lib/db.js           SQLite 数据层 + 默认品牌人设
lib/ai.js           AI 对话 / 生图接口调用、周计划生成、离线模板
lib/prompts.js      平台格式规范与提示词
lib/hot.js          热点抓取、领域分类与 30 分钟定时缓存
lib/xapi.js         X（Twitter）API v2 发布（OAuth 1.0a 签名）
lib/browser.js      Chrome CDP 浏览器自动化发布（实验性）
public/             前端页面（原生 HTML/CSS/JS，无构建）
  app.js            页面逻辑与路由
  styles.css        双主题视觉系统
  sw.js / manifest   PWA 离线壳
data/               运行时数据（已加入 .gitignore，不提交到仓库）
  operation.db      SQLite 数据库
  uploads/          上传图片和生成的配图
  settings.json     AI 接口 / X API 配置（含 Key，请勿外传）
  hot-cache.json    热点缓存
```

## 数据与安全

- 所有数据（包括账号人设、内容、素材、线索）保存在本机 `data/` 目录，备份时复制整个 `data/` 即可；仓库代码不包含任何人设数据。
- AI Key、生图 Key、X API 凭证只保存在本机 `data/settings.json`，不会上传到其他服务。
- `data/` 已加入 `.gitignore`，不会随仓库提交。

## 已知说明

- 浏览器自动化依赖平台页面结构，平台改版时可能失效；失败时会保留 Chrome 窗口并提示手动完成，或改用半自动发布。
- 热点抓取依赖公开接口和 RSS，来源偶发不可用时会保留上次缓存并在页面显示来源状态。
- 自动发布仅支持带配图的内容（小红书 / Instagram / TikTok 需要图片）。
