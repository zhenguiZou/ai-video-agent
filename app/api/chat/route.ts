import { NextRequest, NextResponse } from 'next/server'
import { callLLM, ChatMessage } from '@/app/lib/aiClient'

// 默认系统提示词
const DEFAULT_SYSTEM_PROMPT = `你是一个友好、专业的 AI 助手。
请用简洁清晰的中文回答用户的问题。
如果用户的问题不清楚，可以礼貌地请求澄清。`

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages, systemPrompt } = body as {
      messages: ChatMessage[]
      systemPrompt?: string
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: '请提供有效的消息列表' },
        { status: 400 }
      )
    }

    // 构建完整的消息列表（包含系统提示词）
    const fullMessages: ChatMessage[] = [
      { role: 'system', content: systemPrompt || DEFAULT_SYSTEM_PROMPT },
      ...messages,
    ]

    // 调用大模型
    const reply = await callLLM(fullMessages)

    return NextResponse.json({ reply })
  } catch (error) {
    console.error('Chat API 错误:', error)
    
    const errorMessage = error instanceof Error ? error.message : '未知错误'
    
    return NextResponse.json(
      { error: `AI 回复失败: ${errorMessage}` },
      { status: 500 }
    )
  }
}



