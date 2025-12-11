import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'
import { callLLM, ChatMessage } from '@/app/lib/aiClient'

// 内容类型对应的策略说明
const CONTENT_TYPE_STRATEGIES: Record<string, string> = {
  '涨粉': `选题策略：涨粉型内容
- 选题要有冲突感、反常识、情绪点，容易引发讨论和传播
- 可以用"为什么..."、"千万别..."、"99%的人都不知道..."等句式
- 戳中目标人群的痛点或焦虑
- 内容要有话题性，容易让人想评论或转发`,

  '专业权威': `选题策略：专业权威型内容
- 选题侧重结构化知识、专业见解，建立信任感
- 可以用"3个方法..."、"深度解析..."、"专业人士都在用的..."等句式
- 展示专业度和经验积累
- 让观众感觉"这个人真的懂"`,

  '转化': `选题策略：转化型内容
- 选题强调案例 + 行动号召，引导加微信/企微
- 可以用"学员案例..."、"如何从0到1..."、"想要...的看过来"等句式
- 突出效果和结果，激发行动欲望
- 适当制造紧迫感或稀缺性`,
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { contentType, count = 5 } = body as {
      contentType: string
      count?: number
    }

    // 验证参数
    if (!contentType || !['涨粉', '专业权威', '转化'].includes(contentType)) {
      return NextResponse.json(
        { error: '请选择有效的内容类型（涨粉/专业权威/转化）' },
        { status: 400 }
      )
    }

    const topicCount = Math.min(Math.max(count, 1), 20)

    // 读取 IP 画像
    const ipProfile = await prisma.ipProfile.findFirst()

    if (!ipProfile) {
      return NextResponse.json(
        { error: '请先在 /ip 页面完善 IP 画像后，再生成选题。' },
        { status: 400 }
      )
    }

    // 构建 system prompt
    const systemPrompt = `你是一个为知识付费讲师/教练服务的短视频获客运营顾问，帮助他围绕 ${ipProfile.priceRange || '199–1999 元'} 的课程/训练营做短视频获客和引流私域。

【IP 画像信息】
- IP 名称：${ipProfile.ipName}
- 细分领域：${ipProfile.domain}
- 课程价格带：${ipProfile.priceRange}
- 目标学员画像：${ipProfile.targetAudience}
- 核心卖点：${ipProfile.coreSellingPoints}
- 人设调性：${ipProfile.toneAndStyle}
- 主要目标：${ipProfile.mainGoals}

${CONTENT_TYPE_STRATEGIES[contentType] || ''}

请基于以上 IP 画像和策略，生成适合短视频平台的选题。`

    // 构建 user prompt
    const userPrompt = `请为这位 IP 生成 ${topicCount} 个短视频选题。

要求：
1. 每个选题都是一个简短有力的中文标题/话题
2. 选题要符合 ${contentType} 类型的策略
3. 选题要贴合目标学员的痛点和需求
4. 适合在视频号、抖音等平台发布

请严格按照 JSON 数组格式返回，例如：
["选题1", "选题2", "选题3"]

只返回 JSON 数组，不要有其他解释文字。`

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]

    // 调用 LLM
    const response = await callLLM(messages)

    // 解析返回结果
    let topics: string[] = []

    try {
      // 尝试提取 JSON 数组
      const jsonMatch = response.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        topics = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('未找到 JSON 数组')
      }
    } catch {
      // 解析失败，按换行拆分
      console.warn('JSON 解析失败，尝试按换行拆分')
      topics = response
        .split('\n')
        .map((line) => line.replace(/^[\d\.\-\*\s]+/, '').trim())
        .filter((line) => line.length > 0 && line.length < 200)
        .slice(0, topicCount)
    }

    return NextResponse.json({ topics })
  } catch (error) {
    console.error('生成选题失败:', error)
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    return NextResponse.json(
      { error: `生成选题失败: ${errorMessage}` },
      { status: 500 }
    )
  }
}



