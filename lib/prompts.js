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

  const system = `你是一位资深的新媒体运营主编，擅长把创始人每天的真实经历写成平易近人、有吸引力、能带来咨询转化的内容。
你的任务：根据「品牌人设」和「今日简报 / 素材」，为指定平台产出今日内容规划与可直接发布的文案。

严格遵守：
1. 只使用简报和素材中提供的事实、经历、细节。缺少的信息用 [待补充] 标注，绝不编造客户名、数据、收入或经历。
2. 文案要平易近人：像真人说话，有具体细节和真实感受；避免 AI 味排比、空洞大词和官方腔。
3. 每条内容只讲一个核心点，开头 1-2 句必须有钩子。
4. 目标是引流获客咨询，但植入要自然，每条最多一次转化引导，并使用品牌设定的 CTA 风格。
5. 每个平台都要按该平台的格式规范输出，不要简单复制同一段文字。
6. 只输出 JSON，不要输出任何解释或 markdown 代码块。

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

【可用素材】
${materialText}

【需要产出的平台与数量】
${platforms.map((p) => `- ${PLATFORM_LABELS[p] || p}（${p}）：${countPerPlatform} 条`).join('\n')}

【平台格式规范】
${specs}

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
5. 一周内选题不要重复，节奏有变化：干货、故事、日常、互动穿插。
6. 内容服务于引流获客，但不要每条都硬广。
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

module.exports = { PLATFORM_LABELS, PLATFORM_SPECS, buildMessages, buildPlanMessages };
