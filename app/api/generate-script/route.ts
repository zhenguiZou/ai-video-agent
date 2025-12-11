import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import { callLLM, ChatMessage } from '@/app/lib/aiClient'

// 内容类型对应的脚本风格说明
const CONTENT_TYPE_STYLES: Record<string, string> = {
  '涨粉': `脚本风格：涨粉型
- 开头要有强烈的钩子，制造悬念或冲突
- 语言要有情绪张力，能引发共鸣
- 结尾引导关注，可以预告下期内容
- 适当使用反问、设问增加互动感`,

  '专业权威': `脚本风格：专业权威型
- 开头用专业观点或数据吸引注意
- 主体内容有清晰的逻辑结构（如：第一、第二、第三）
- 语言专业但不晦涩，通俗易懂
- 结尾可以总结要点，引导深度学习`,

  '转化': `脚本风格：转化型
- 开头用案例或结果吸引目标用户
- 主体强调方法论和可复制性
- 适当展示学员成果或反馈
- 结尾明确行动号召，引导加微信/企微获取更多`,
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contentType, topic } = body as {
      contentType: string
      topic: string
    }

    // 验证参数
    if (!contentType || !['涨粉', '专业权威', '转化'].includes(contentType)) {
      return NextResponse.json(
        { error: '请选择有效的内容类型（涨粉/专业权威/转化）' },
        { status: 400 }
      )
    }

    if (!topic || topic.trim().length === 0) {
      return NextResponse.json(
        { error: '请提供选题内容' },
        { status: 400 }
      )
    }

    // 读取 IP 画像
    const ipProfile = await prisma.ipProfile.findFirst()

    if (!ipProfile) {
      return NextResponse.json(
        { error: '请先在 /ip 页面完善 IP 画像后，再生成脚本。' },
        { status: 400 }
      )
    }

    // 构建 system prompt
    const systemPrompt = `你是一个为知识付费讲师/教练服务的短视频脚本撰写专家，帮助他围绕 ${ipProfile.priceRange || '199–1999 元'} 的课程/训练营做短视频获客和引流私域。

【IP 画像信息】
- IP 名称：${ipProfile.ipName}
- 细分领域：${ipProfile.domain}
- 课程价格带：${ipProfile.priceRange}
- 目标学员画像：${ipProfile.targetAudience}
- 核心卖点：${ipProfile.coreSellingPoints}
- 人设调性：${ipProfile.toneAndStyle}
- 主要目标：${ipProfile.mainGoals}

${CONTENT_TYPE_STYLES[contentType] || ''}

【脚本要求】
1. 输出为短视频口播脚本，时长控制在 30–60 秒（约 150-300 字）
2. 使用第一人称口吻，语气符合 IP 的人设调性
3. 适配视频号、抖音等平台
4. 结构：开头抓注意力（3-5秒）→ 主体内容（20-40秒）→ 结尾行动号召（5-10秒）`

    // 构建 user prompt
    const userPrompt = `请为以下选题生成完整的短视频口播脚本：

【选题】${topic}

请输出以下内容，严格使用 JSON 格式：
{
  "script": "完整的口播脚本文字，包含开头、主体、结尾",
  "titles": ["标题候选1", "标题候选2", "标题候选3"],
  "coverTexts": ["封面文案1", "封面文案2"]
}

要求：
1. script：一整段可以直接口播的脚本，150-300字
2. titles：2-3个视频标题候选，要吸引点击
3. coverTexts：1-2条封面文案，适合放在视频封面上的短句

只返回 JSON 对象，不要有其他解释文字。`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]

    // 调用 LLM
    const response = await callLLM(messages)

    // 解析返回结果
    let result = {
      script: '',
      titles: [] as string[],
      coverTexts: [] as string[],
    }

    try {
      // 尝试提取 JSON 对象
      const jsonMatch = response.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        result = {
          script: parsed.script || '',
          titles: Array.isArray(parsed.titles) ? parsed.titles : [],
          coverTexts: Array.isArray(parsed.coverTexts) ? parsed.coverTexts : [],
        }
      } else {
        throw new Error('未找到 JSON 对象')
      }
    } catch {
      // 解析失败，尝试简单提取
      console.warn('JSON 解析失败，尝试简单提取')
      
      // 把整个响应作为脚本
      result.script = response
      result.titles = [`${topic}`]
      result.coverTexts = ['点击查看详情']
    }

    // 确保返回结果不为空
    if (!result.script) {
      result.script = response
    }
    if (result.titles.length === 0) {
      result.titles = [topic]
    }
    if (result.coverTexts.length === 0) {
      result.coverTexts = ['了解更多']
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error('生成脚本失败:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    return NextResponse.json(
      { error: `生成脚本失败: ${errorMessage}` },
      { status: 500 }
    )
  }
}



