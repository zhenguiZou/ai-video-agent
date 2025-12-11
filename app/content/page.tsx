'use client'

import { useState } from 'react'

type ContentType = '涨粉' | '专业权威' | '转化'

interface Topic {
  id: string
  text: string
}

interface GeneratedResult {
  script: string
  titles: string[]
  coverTexts: string[]
}

const CONTENT_TYPES: ContentType[] = ['涨粉', '专业权威', '转化']

export default function ContentPage() {
  // 选题生成相关状态
  const [contentType, setContentType] = useState<ContentType>('涨粉')
  const [topicCount, setTopicCount] = useState(5)
  const [topics, setTopics] = useState<Topic[]>([])
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [generatingTopics, setGeneratingTopics] = useState(false)

  // 脚本生成相关状态
  const [generatedResult, setGeneratedResult] = useState<GeneratedResult | null>(null)
  const [generatingScript, setGeneratingScript] = useState(false)

  // 错误和提示状态
  const [error, setError] = useState<string | null>(null)

  // 生成唯一 ID
  const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`

  // 生成选题
  const handleGenerateTopics = async () => {
    setGeneratingTopics(true)
    setError(null)
    setTopics([])
    setSelectedTopic(null)
    setGeneratedResult(null)

    try {
      const response = await fetch('/api/generate-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType, count: topicCount }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '生成选题失败')
      }

      const newTopics: Topic[] = data.topics.map((text: string) => ({
        id: generateId(),
        text,
      }))

      setTopics(newTopics)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成选题失败'
      setError(errorMessage)
    } finally {
      setGeneratingTopics(false)
    }
  }

  // 生成脚本
  const handleGenerateScript = async (topic: Topic) => {
    setSelectedTopic(topic)
    setGeneratingScript(true)
    setError(null)
    setGeneratedResult(null)

    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType, topic: topic.text }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '生成脚本失败')
      }

      setGeneratedResult({
        script: data.script,
        titles: data.titles,
        coverTexts: data.coverTexts,
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '生成脚本失败'
      setError(errorMessage)
    } finally {
      setGeneratingScript(false)
    }
  }

  // 复制文本到剪贴板
  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
      // 简单提示（可以后续改成 toast）
      alert(`${label} 已复制到剪贴板`)
    } catch {
      alert('复制失败，请手动复制')
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">内容生成</h1>
            <p className="text-slate-400">生成短视频选题和脚本</p>
          </div>
          <a href="/" className="text-slate-400 hover:text-emerald-400 transition-colors">
            ← 返回首页
          </a>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* 左侧：选题生成区域 */}
          <div className="space-y-6">
            {/* 选题配置 */}
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h2 className="text-lg font-semibold text-white mb-4">📝 生成选题</h2>
              
              {/* 内容类型选择 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  内容类型
                </label>
                <div className="flex flex-wrap gap-2">
                  {CONTENT_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => setContentType(type)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        contentType === type
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* 选题数量 */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  生成数量
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={topicCount}
                  onChange={(e) => setTopicCount(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="w-24 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="ml-2 text-slate-400 text-sm">个选题</span>
              </div>

              {/* 生成按钮 */}
              <button
                onClick={handleGenerateTopics}
                disabled={generatingTopics}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
              >
                {generatingTopics ? '生成中...' : '🚀 生成选题'}
              </button>
            </div>

            {/* 选题列表 */}
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h2 className="text-lg font-semibold text-white mb-4">
                📋 选题列表
                {topics.length > 0 && (
                  <span className="ml-2 text-sm text-slate-400">({topics.length}个)</span>
                )}
              </h2>

              {topics.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  {generatingTopics ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>正在生成选题...</span>
                    </div>
                  ) : (
                    '点击上方按钮生成选题'
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {topics.map((topic, index) => (
                    <div
                      key={topic.id}
                      className={`p-4 rounded-lg border transition-colors ${
                        selectedTopic?.id === topic.id
                          ? 'bg-emerald-600/20 border-emerald-500'
                          : 'bg-slate-700/50 border-slate-600 hover:border-slate-500'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <span className="text-emerald-400 text-sm font-medium mr-2">
                            {index + 1}.
                          </span>
                          <span className="text-slate-200">{topic.text}</span>
                        </div>
                        <button
                          onClick={() => handleGenerateScript(topic)}
                          disabled={generatingScript && selectedTopic?.id === topic.id}
                          className="shrink-0 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white text-sm rounded-lg transition-colors"
                        >
                          {generatingScript && selectedTopic?.id === topic.id
                            ? '生成中...'
                            : '生成脚本'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧：脚本展示区域 */}
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h2 className="text-lg font-semibold text-white mb-4">🎬 脚本内容</h2>

              {!selectedTopic && !generatingScript ? (
                <div className="text-center py-12 text-slate-500">
                  选择一个选题后点击"生成脚本"
                </div>
              ) : generatingScript ? (
                <div className="text-center py-12">
                  <div className="flex items-center justify-center gap-2 text-slate-400">
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    <span>正在生成脚本...</span>
                  </div>
                </div>
              ) : generatedResult ? (
                <div className="space-y-6">
                  {/* 当前选题 */}
                  <div className="p-3 bg-slate-700/50 rounded-lg">
                    <span className="text-sm text-slate-400">当前选题：</span>
                    <p className="text-emerald-400 font-medium mt-1">{selectedTopic?.text}</p>
                  </div>

                  {/* 脚本内容 */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm font-medium text-slate-300">口播脚本</label>
                      <button
                        onClick={() => copyToClipboard(generatedResult.script, '脚本')}
                        className="text-xs text-emerald-400 hover:text-emerald-300"
                      >
                        复制
                      </button>
                    </div>
                    <div className="p-4 bg-slate-700/50 rounded-lg text-slate-200 whitespace-pre-wrap leading-relaxed">
                      {generatedResult.script}
                    </div>
                  </div>

                  {/* 标题候选 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      标题候选
                    </label>
                    <div className="space-y-2">
                      {generatedResult.titles.map((title, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                        >
                          <span className="text-slate-200">{title}</span>
                          <button
                            onClick={() => copyToClipboard(title, '标题')}
                            className="text-xs text-emerald-400 hover:text-emerald-300"
                          >
                            复制
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 封面文案 */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      封面文案建议
                    </label>
                    <div className="space-y-2">
                      {generatedResult.coverTexts.map((text, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg"
                        >
                          <span className="text-slate-200">{text}</span>
                          <button
                            onClick={() => copyToClipboard(text, '封面文案')}
                            className="text-xs text-emerald-400 hover:text-emerald-300"
                          >
                            复制
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* TODO: 后续功能扩展 */}
            <div className="bg-slate-800/50 rounded-xl p-4 border border-dashed border-slate-600">
              <p className="text-slate-500 text-sm text-center">
                💡 后续扩展：保存到数据库、历史记录、批量导出...
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}



