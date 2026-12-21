const PLATFORM_LABELS = {
  xiaohongshu: '小红书',
  instagram: 'Instagram',
  x: 'X (Twitter)',
  tiktok: 'TikTok'
};

const PLATFORM_SPECS = {
  xiaohongshu: `【小红书】
- title：20 字以内，带身份感/数字/场景钩子，像真实分享，不要标题党
- body：300-600 字中文，第一人称口语化，短句分段（每段 1-3 行），每段最多 1 个 emoji；要有具体细节、真实感受和可落地的方法
- 结尾自然引导互动（提问 / 评论区 / 私信），业务引导最多一次，软一点
- hashtags：6-10 个中文话题标签（不带 # 号）
- image_text：配图卡片文案 {"title": "≤14字", "points": ["3-5条，每条≤18字"]}
- image_idea：这条内容适合配什么图（真实照片/卡片/对比图）`,
  instagram: `【Instagram】
- All copy in English.
- title: short internal label (not shown on IG), can be a short English headline.
- body: caption, 3-6 short lines. Strong first-line hook. Warm, professional, official brand voice. Light emoji use (0-2). End with a clear CTA (visit website or DM for a quote).
- hashtags: 10-15 relevant English hashtags (no # sign), mix of broad and niche.
- image_text: English text for a visual card {"title": "≤6 words", "points": ["3-4 bullets, ≤8 words each"]}
- image_idea: what photo/visual pairs best with this post.`,
  x: `【X / Twitter】
- All copy in English.
- Single post or short thread. Keep each tweet under 280 characters. If a thread, separate tweets with a blank line and start each with "1/", "2/" etc.
- title: short internal label.
- body: the tweet or thread text. Hook in the first line. Official, helpful tone. Include the website or a clear CTA where natural.
- hashtags: 1-3 English hashtags (no # sign).
- image_text: English card text {"title": "≤6 words", "points": ["2-3 bullets, ≤8 words each"]}
- image_idea: suggested visual.`,
  tiktok: `【TikTok 短视频脚本】
- All copy in English.
- title: short internal label.
- body: a 30-45 second video script with sections:
  [0-3s Hook] spoken line + on-screen text
  [Scene 1] visual description / [VO] voiceover / [Text] on-screen caption
  [Scene 2] ...
  [CTA] spoken + on-screen
- Keep sentences short and speakable.
- hashtags: 5-8 English hashtags (no # sign).
- image_text: cover card text {"title": "≤5 words", "points": ["2-3 bullets, ≤6 words each"]}
- image_idea: visual style / shot list suggestion.`
};

/* 各平台发布规则与合规红线（硬性要求，避免限流、判定违规/黑号或封号） */
const PLATFORM_COMPLIANCE = {
  xiaohongshu: `- 遵守小红书社区规范与《广告法》：禁用绝对化/极限词（最、第一、唯一、顶级、极致、100%、国家级、全网最低、保证、包过、稳赚等）以及虚假承诺、收益保证、夸大效果。
- 禁止站外导流：正文、标题、配图文案中不得出现微信/微信号/VX/加V/QQ/手机号/二维码/外部网址/邮箱，以及「加我领资料」「私信发你」「评论区留邮箱」「扫码」等导流话术；引导咨询只能用平台内合规说法（如「有类似情况可以在评论区说说」「想了解可以私信聊聊」），每条最多一次且不能像广告。
- 禁止诱导互动：不写「点赞过百更新」「关注抽奖」「转发领取」「互赞互关」「评论区扣1」「收藏再看」等诱导话术。
- 不写低俗擦边、制造焦虑、引战对立、炫富、夸大收入或效果的内容；不涉及医疗、金融投资、法律等专业承诺；不碰政治敏感、时政和社会争议话题。
- 保持原创真人感，不搬运洗稿、不堆砌关键词；标题不标题党、不堆叠感叹号和夸张符号；话题标签 6-10 个且与内容强相关，不蹭无关热点。
- 配图建议中不得出现联系方式、二维码、水印或其他平台名称/logo。`,
  instagram: `- Follow Instagram Community Guidelines and Meta policies: no prohibited, misleading, fake, adult, violent, hateful, discriminatory, medical, financial-guarantee or get-rich-quick content.
- No engagement bait: never write "tag 3 friends", "like to win", "comment YES", "follow for follow", "share to unlock" or similar; invite genuine questions or DMs instead.
- No spam behavior: keep to 10-15 relevant hashtags, vary them between posts, never use unrelated trending tags or keyword stuffing, and never repeat the same caption across posts.
- No off-platform contact spam in the caption: no phone numbers, emails, WhatsApp, WeChat, QR codes or raw URLs (links in captions are not clickable anyway); point to "link in bio" or DM only.
- Avoid ALL CAPS, excessive emojis/symbols, shocking or clickbait claims, before/after health claims, guaranteed results or income, competitor bashing, and others' watermarks or reposted content.
- Keep copy original, accurate and brand-safe.`,
  x: `- Follow the X Rules and spam policy: no bulk or duplicate posting, no repetitive/unrelated hashtags, no misleading claims, no impersonation, no adult, violent, hateful or politically sensitive content.
- Keep hashtags to 1-3 relevant tags, avoid @-mentioning accounts unless provided in the brand info, and never stuff keywords or multiple links.
- No engagement bait ("follow + repost to win", "like if you agree"), no fake urgency, no medical/financial guarantees or get-rich-quick claims.
- Don't repeat the same text or thread structure; every post must add original, specific value. At most one link, only the brand website if provided; no URL shorteners, phone numbers, WhatsApp or WeChat contacts.
- Keep each tweet under 280 characters, avoid ALL CAPS and excessive emoji/symbols.`,
  tiktok: `- Follow TikTok Community Guidelines: no misleading or deceptive claims, no guaranteed income or results, no medical/health/financial guarantees, no adult, violent, hateful, dangerous or restricted content, and no promotion of prohibited goods or services.
- No engagement bait or spam: no "follow for follow", "like this to win", "comment 1 for link", fake giveaways, or repeated identical captions/comments.
- No off-platform contact info or redirects in the script or on-screen text: no WeChat, WhatsApp, phone numbers, QR codes or external URLs; CTA should stay platform-safe (link in bio, DM, or the brand website only if provided in the brand info).
- Don't use other platforms' watermarks/logos or reposted content; avoid shocking or threatening hooks, excessive symbols, ALL CAPS, or clickbait that doesn't match the video content.
- Keep hashtags to 5-8 relevant, varied tags (no unrelated trending tags or keyword stuffing).
- On-screen text must be short, readable, brand-safe and consistent with the spoken content.`
};

function brandBlock(brand) {
  const pillars = (brand.pillars || []).map((p) => `- ${p.name}：${p.desc}`).join('\n');
  return `【品牌 / 账号】
名称：${brand.name}
账号：${brand.handle || ''}
网站：${brand.website || '（无）'}
语言：${brand.language === 'en' ? '英文 English' : '中文'}
人设：${brand.persona}
目标受众：${brand.audience}
语气风格：${brand.tone}
必须做到：
${(brand.dos || []).map((x) => `- ${x}`).join('\n')}
绝对避免：
${(brand.donts || []).map((x) => `- ${x}`).join('\n')}
内容栏目（尽量贴近其中之一，并可在 reason 中注明）：
${pillars}
转化引导 CTA：${brand.cta}
语气参考样例：
${brand.sample || ''}`;
}

const HOOK_STYLES = [
  '具体时间/地点/动作的画面感开头',
  '一句反常识或反直觉的判断开头',
  '先抛出结果或数字，再讲过程',
  '直接引用对方的一句话/一个问题开头',
  '用读者最关心的痛点问题开头',
  '从一个小冲突或意外开头',
  '先承认一个错误/踩坑再展开',
  '用对比（以前 vs 现在 / 做对 vs 做错）开头'
];
const NARRATIVE_STYLES = [
  '真实经历复盘：背景→细节→转折→收获',
  '清单/步骤型：直接给可照做的 3-5 步',
  '案例拆解：客户/读者问题→判断→解决过程→结果',
  '观点文：亮出观点→用经历或例子支撑→给行动建议',
  '对话/问答型：一问一答推进',
  '日常记录型：一天或一个场景的时间线',
  '避坑型：常见误区→为什么错→正确做法',
  '前后对比型：改前改后、用前用后'
];
const TONE_STYLES = [
  '平实真诚，像朋友聊天',
  '轻快有节奏，带一点幽默',
  '冷静克制，有判断力',
  '温暖有共鸣，带情绪细节',
  '专业但不端着，口语化'
];

function pickVariants(n) {
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const hooks = shuffle(HOOK_STYLES);
  const stories = shuffle(NARRATIVE_STYLES);
  const tones = shuffle(TONE_STYLES);
  return Array.from({ length: Math.max(1, n) }, (_, i) => ({
    hook: hooks[i % hooks.length],
    story: stories[(i + Math.floor(i / hooks.length)) % stories.length],
    tone: tones[i % tones.length]
  }));
}

function analyzeBrief(brief) {
  const text = String(brief || '').trim();
  const lines = text
    .split(/\n+/)
    .map((s) => s.trim().replace(/^[-*·•\d.、)）\s]+/, ''))
    .filter(Boolean);
  const numbers = [
    ...new Set(
      text.match(/\d+(?:\.\d+)?\s*(?:%|万|元|块|天|周|个月|年|小时|分钟|次|单|个|位|家|页|条|倍|k|K|w|W)?/g) || []
    )
  ]
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);
  const quotes = [...new Set(text.match(/[「“"『][^」”"』]{2,60}[」”"』]/g) || [])].slice(0, 4);
  const timeWords = [
    ...new Set(
      text.match(
        /(?:今天|昨天|前天|早上|上午|中午|下午|晚上|凌晨|周末|上周|下周|周一|周二|周三|周四|周五|周六|周日|\d{1,2}[点:：]\d{0,2})/g
      ) || []
    )
  ].slice(0, 6);
  return { text, lines, numbers, quotes, timeWords };
}

function briefAdaptHints(text) {
  const hints = [];
  if (/客户|询盘|订单|成交|报价|买家|甲方|合作/.test(text)) {
    hints.push('包含客户/询盘/合作场景：优先写成小故事或案例复盘，写清楚转折、对方原话或真实问题，再给可复用做法。');
  }
  if (/独立站|官网|SEO|GEO|网站|落地页|建站/.test(text)) {
    hints.push('涉及独立站/网站：把具体操作步骤、自查清单或改版前后对比写清楚，让读者能照着做。');
  }
  if (/AI|人工智能|大模型|ChatGPT|GPT|自动化|智能体/.test(text)) {
    hints.push('涉及 AI：写清楚你具体用它做了什么、输入了什么、得到什么结果或踩了什么坑，不要空谈趋势。');
  }
  if (/旅行|旅游|出差|行程|酒店|机票|签证|展会|考察|客户拜访/.test(text)) {
    hints.push('涉及旅行/出差：用具体路线、时间安排、现场细节和真实感受，自然带出服务或经验价值。');
  }
  if (/早起|运动|健身|跑步|自律|作息|饮食|读书/.test(text)) {
    hints.push('涉及生活方式：用真实时间线和具体感受呈现状态，避免说教和空泛鸡汤。');
  }
  if (/软件|开发|代码|小程序|系统|工具|产品/.test(text)) {
    hints.push('涉及软件开发/工具：用具体问题、解决过程和结果讲清楚价值，少堆术语。');
  }
  if (text.length < 30) {
    hints.push('简报较短：不要编造具体经历；从品牌栏目中选一个角度，围绕简报关键词给出可执行的方法、清单、自查问题或场景建议。');
  }
  if (!hints.length) {
    hints.push('从简报中挑出最有画面的一个细节作为每条内容的开头锚点，不要写成泛泛的总结或口号。');
  }
  return hints.slice(0, 4);
}

function buildMessages({ brand, date, brief, items, platforms, countPerPlatform }) {
  const materialText = items.length
    ? items
        .map(
          (it, i) =>
            `${i + 1}. [${it.type}] ${it.title || ''}${it.content ? '：' + it.content : ''}${
              it.url ? ' 链接：' + it.url : ''
            }${it.tags && it.tags.length ? ' 标签：' + it.tags.join('、') : ''}`
        )
        .join('\n')
    : '（无，仅根据今日简报）';

  const specs = platforms.map((p) => PLATFORM_SPECS[p]).filter(Boolean).join('\n\n');
  const compliance = platforms
    .map((p) => `■ ${PLATFORM_LABELS[p] || p}\n${PLATFORM_COMPLIANCE[p] || ''}`)
    .filter(Boolean)
    .join('\n');
  const details = analyzeBrief(brief);
  const adaptHints = briefAdaptHints(details.text);
  const totalPosts = Math.max(1, platforms.length * countPerPlatform);
  const variants = pickVariants(totalPosts);
  const detailBits = [];
  if (details.timeWords.length) detailBits.push('时间/时段：' + details.timeWords.join('、'));
  if (details.numbers.length) detailBits.push('数字/数量：' + details.numbers.join('、'));
  if (details.quotes.length) detailBits.push('原话/引用：' + details.quotes.join(' '));

  const system = `你是一位资深的新媒体运营主编，擅长把创始人每天的真实经历写成有画面感、有个性、平易近人、能带来咨询转化的内容。
你的任务：根据「品牌人设」和「今日简报 / 素材」，为指定平台产出今日内容规划与可直接发布的文案。

写作前先在内部完成拆解（不要把拆解过程输出）：
- 从简报里找出最具体的人物、时间、地点、动作、数字、对话/原话、情绪转折、冲突、结果和方法；
- 每条内容选一个不同的细节作为开头锚点，并把细节真正写进正文，而不是只写抽象总结；
- 简报信息不足时不要编造具体经历，改为围绕简报关键词给出具体可执行的建议、清单、自查步骤或场景假设。

严格遵守：
1. 只使用简报和素材中提供的事实、经历、细节。缺少的信息用 [待补充] 标注，绝不编造客户名、数据、收入或经历。
2. 文案要平易近人、有真人感：像真人说话，有具体细节、个人判断和真实感受；避免 AI 味排比、空洞大词和官方腔。
3. 每条内容只讲一个核心点，开头 1-2 句必须有钩子，不要用「大家好，我是…」「今天想和大家分享」这类开场。
4. 目标是引流获客咨询，但植入要自然，每条最多一次转化引导，并使用品牌设定的 CTA 风格。
5. 每个平台都要按该平台的格式规范输出，不要简单复制同一段文字，也不要跨平台直译或复述。
6. 本次多条内容必须明显不同：开头方式、叙事结构、情绪基调、内容形式都要有差异，不能只换几个词或套同一个模板。
7. 禁止模板化套话和 AI 味表达：不要用「在这个快节奏的时代」「首先…其次…最后」「让我们一起」「干货满满」「建议收藏」「姐妹们冲」等空泛句式；不要每条都写成「痛点—方法—总结」。
8. 严格遵守对应平台的社区规范、广告法和发布规则（见【平台合规硬性要求】），绝不输出可能被判定为导流、诱导互动、虚假宣传、违禁词、敏感话题或垃圾内容的信息，避免被平台限流、判定黑号或封号。
9. 只输出 JSON，不要输出任何解释或 markdown 代码块。

输出 JSON 结构：
{
  "plan_summary": "80字以内的今日规划说明：今天主打什么主题、为什么这样安排、各平台如何分工",
  "best_times": {"平台id": "建议发布时间，如 20:00"},
  "posts": [
    {
      "platform": "平台id（xiaohongshu / instagram / x / tiktok）",
      "title": "标题",
      "body": "正文",
      "hashtags": ["标签1", "标签2"],
      "image_text": {"title": "卡片主标题", "points": ["要点1", "要点2"]},
      "image_idea": "配图建议",
      "reason": "这条内容的选题角度与目的（一句话）"
    }
  ]
}`;

  const user = `${brandBlock(brand)}

【日期】${date}

【今日简报 / 用户输入】
${brief || '（用户今天没有额外说明，请从素材库和内容栏目中挑选合适的主题，给出今日规划）'}

【简报要点拆解（请优先把下列具体信息写进内容，而不是泛泛而谈）】
- 原始要点：
${details.lines.length ? details.lines.map((l, i) => `${i + 1}. ${l}`).join('\n') : '（无）'}
- 提取到的细节：${detailBits.length ? detailBits.join('；') : '（简报里没有明显的时间/数字/原话，请从原始要点中找具体动作、场景或情绪）'}
- 简报适配建议：
${adaptHints.map((h) => '- ' + h).join('\n')}

【可用素材】
${materialText}

【需要产出的平台与数量】
${platforms.map((p) => `- ${PLATFORM_LABELS[p] || p}（${p}）：${countPerPlatform} 条`).join('\n')}

【本次创作差异化要求（必须执行）】
- 本次共需 ${totalPosts} 条，请按输出顺序为每条分配不同的写法，禁止重复：
${variants.map((v, i) => `  ${i + 1}. 开头：${v.hook}；结构：${v.story}；情绪：${v.tone}`).join('\n')}
- 每条正文至少出现 2 个来自简报或素材的具体细节（时间、动作、数字、原话、场景或情绪），不能只写抽象观点。
- 同一平台的多条内容必须换角度、换场景或换结构；不同平台之间不要互相复述或直译。
- 禁止使用模板化套话，不要把每条都写成相同的「痛点—方法—总结」结构。

【平台格式规范】
${specs}

【平台合规硬性要求（必须逐条遵守，违反可能导致限流、判定违规/黑号或封号）】
${compliance}

请输出 JSON。`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user }
  ];
}

function buildPlanMessages({ brand, weekStart, dates, slots, topics }) {
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const slotLines = slots
    .map((s, i) => {
      const idx = dates.indexOf(s.date);
      return `${i + 1}. ${s.date}（${dayNames[idx] || ''}） ${PLATFORM_LABELS[s.platform] || s.platform}（${s.platform}）`;
    })
    .join('\n');
  const topicText = topics.length
    ? topics
        .map(
          (t, i) =>
            `${i + 1}. [topic_id=${t.id}] ${t.title || ''}${t.content ? '：' + String(t.content).slice(0, 140) : ''}${
              t.tags && t.tags.length ? ' 标签：' + t.tags.join('、') : ''
            }`
        )
        .join('\n')
    : '（选题库为空，请根据品牌内容栏目自行规划选题）';

  const system = `你是一位资深的新媒体运营主编，负责为品牌规划一周（周日至周六）的内容选题排期。
你的任务：根据「品牌人设」和「选题库」，为给定的每个排期槽位填写具体选题。

严格遵守：
1. 只能使用给定的日期和平台槽位，不要增删或修改日期、平台。
2. 优先使用「选题库」中的选题：如果某个槽位采用了选题库里的选题，必须在 topic_id 字段填写它对应的数字 id；用完后围绕品牌内容栏目补足，此时 topic_id 填 null。
3. topic 是具体的选题标题（让人一眼知道这条讲什么），不要只写栏目名；中文 10-22 字，英文不超过 8 个词。
4. angle 用一句话说明切入角度和核心内容（中文 25-50 字，英文不超过 25 个词），要具体、平易近人，避免空泛。
5. 一周内选题不要重复，节奏有变化：干货、故事、日常、互动穿插；不要所有选题都套用「N 个方法/技巧」「如何 xxx」的同一句式，尽量带具体场景、具体问题或真实细节。
6. 内容服务于引流获客，但不要每条都硬广；选题必须符合对应平台社区规范，避开违禁、敏感、低俗擦边、医疗/金融承诺、夸大收益、引战对立等容易被限流或判定违规的话题。
7. 只输出 JSON，不要输出任何解释或 markdown 代码块。

输出 JSON 结构：
{
  "items": [
    {"date": "YYYY-MM-DD", "platform": "平台id", "pillar": "栏目名", "topic": "选题标题", "angle": "切入角度", "topic_id": null}
  ]
}`;

  const user = `${brandBlock(brand)}

【周计划起始日（周日）】${weekStart}
【本周日期】${dates.join('、')}

【需要规划的槽位（共 ${slots.length} 条）】
${slotLines}

【选题库（优先使用）】
${topicText}

请为每个槽位输出一条，共 ${slots.length} 条，只输出 JSON。`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user }
  ];
}

function buildBrandMessages(input) {
  const language = input.language === 'en' ? 'en' : 'zh';
  const platforms = (input.platforms || []).map((p) => `${PLATFORM_LABELS[p] || p}（${p}）`).join('、') || '（未指定）';
  const system = `你是一位资深的新媒体品牌策略顾问，擅长为个人 IP 和品牌官方账号从零设计清晰、可落地、平易近人的账号人设。
你的任务：根据用户提供的业务信息和基础设置，生成一份完整的品牌人设配置，用于后续 AI 内容生成。

严格遵守：
1. 所有字段必须完整、具体、可直接使用，不要留空或写占位符。
2. 只根据用户提供的业务信息合理提炼，不要编造不存在的客户名、收入、资质或夸张承诺。
3. 输出语言：${language === 'en' ? '英文 English（name 可保留用户输入的名称；persona、audience、tone、dos、donts、pillars、cta、sample 全部用英文）' : '中文（平实、具体、像真人说话，避免空洞大词）'}。
4. 人设要平易近人、有真实感，内容目标服务于引流获客，但表达不要硬广、不要叫卖。
5. pillars 生成 4-6 个内容栏目；dos 生成 5-7 条；donts 生成 4-6 条；sample 写 3-5 行符合语气的示例内容。
6. colors 给出适合该账号配图卡的配色：bg 为浅色背景、ink 为深色文字、accent 为强调色、soft 为浅色辅助色，均为 #RRGGBB 格式，保证文字清晰可读。
7. 只输出 JSON，不要输出任何解释或 markdown 代码块。

输出 JSON 结构：
{
  "name": "账号名称",
  "handle": "账号 ID / Handle，可留空字符串",
  "website": "网站，可留空字符串",
  "persona": "人设：账号是谁、在做什么、想给人什么感觉（80-150字）",
  "audience": "目标受众：想吸引谁、他们的痛点和兴趣",
  "tone": "语气风格：怎么说话、要注意什么",
  "dos": ["必须做到1", "必须做到2"],
  "donts": ["绝对避免1", "绝对避免2"],
  "pillars": [{"name": "栏目名", "desc": "栏目内容说明"}],
  "cta": "转化引导 CTA：自然引导咨询/访问网站的一句话",
  "sample": "语气参考样例（3-5行）",
  "colors": {"bg": "#RRGGBB", "ink": "#RRGGBB", "accent": "#RRGGBB", "soft": "#RRGGBB"}
}`;

  const user = `请为下面这个账号生成完整人设：

【账号名称】${input.name || '（未填写，请根据业务起一个合适的名称）'}
【账号 Handle】${input.handle || '（未填写）'}
【网站】${input.website || '（未填写）'}
【输出语言】${language === 'en' ? '英文 English' : '中文'}
【发布平台】${platforms}

【业务 / 账号方向】
${input.business || '（未填写）'}

【目标受众（用户补充）】${input.audience || '（未填写，请合理推断）'}
【语气偏好（用户补充）】${input.tone || '（未填写，请合理设计）'}
【转化目标 / 希望引导用户做什么】${input.goal || '（未填写，请围绕咨询或访问网站设计自然的 CTA）'}

请只输出 JSON。`;

  return [
    { role: 'system', content: system },
    { role: 'user', content: user }
  ];
}

module.exports = { PLATFORM_LABELS, PLATFORM_SPECS, buildMessages, buildPlanMessages, buildBrandMessages };
