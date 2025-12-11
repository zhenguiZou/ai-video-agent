// app/lib/aiClient.ts
// AI 大模型调用封装，目前使用 DeepSeek，后续可切换为 OpenAI 等

export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface LLMConfig {
  model?: string
  temperature?: number
  maxTokens?: number
}

// DeepSeek API 配置
const DEEPSEEK_BASE_URL = 'https://api.deepseek.com/v1/chat/completions'
const DEFAULT_MODEL = 'deepseek-chat'

/**
 * 调用大模型 API
 * @param messages 消息历史
 * @param config 可选配置
 * @returns AI 回复内容
 */
export async function callLLM(
  messages: ChatMessage[],
  config?: LLMConfig
): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY

  if (!apiKey) {
    throw new Error('缺少 DEEPSEEK_API_KEY 环境变量，请在项目根目录配置 .env.local')
  }

  const response = await fetch(DEEPSEEK_BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: config?.model ?? DEFAULT_MODEL,
      messages,
      temperature: config?.temperature ?? 0.7,
      max_tokens: config?.maxTokens ?? 2048,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`DeepSeek API 调用失败：${response.status} ${text}`)
  }

  const data = await response.json()

  const content = data?.choices?.[0]?.message?.content ?? ''

  return content
}

/**
 * 带系统提示词的对话
 * @param systemPrompt 系统提示词
 * @param userMessage 用户消息
 * @param history 可选的历史消息
 * @param config 可选配置
 * @returns AI 回复内容
 */
export async function chat(
  systemPrompt: string,
  userMessage: string,
  history: ChatMessage[] = [],
  config?: LLMConfig
): Promise<string> {
  const messages: ChatMessage[] = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userMessage },
  ]

  return callLLM(messages, config)
}



