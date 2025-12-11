'use client'

import { useState, useEffect } from 'react'

// 主要目标选项
const GOAL_OPTIONS = ['涨粉', '树立权威', '引流私域']

interface IpProfileData {
  id?: number
  ipName: string
  domain: string
  priceRange: string
  targetAudience: string
  mainGoals: string
  coreSellingPoints: string
  toneAndStyle: string
}

const initialFormData: IpProfileData = {
  ipName: '',
  domain: '',
  priceRange: '',
  targetAudience: '',
  mainGoals: '',
  coreSellingPoints: '',
  toneAndStyle: '',
}

export default function IpProfilePage() {
  const [formData, setFormData] = useState<IpProfileData>(initialFormData)
  const [selectedGoals, setSelectedGoals] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // 页面加载时获取数据
  useEffect(() => {
    fetchIpProfile()
  }, [])

  // 获取 IP 画像数据
  const fetchIpProfile = async () => {
    try {
      const res = await fetch('/api/ip-profile')
      const data = await res.json()
      
      if (data && data.id) {
        setFormData(data)
        // 解析 mainGoals 字符串为数组
        if (data.mainGoals) {
          setSelectedGoals(data.mainGoals.split(',').filter(Boolean))
        }
      }
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  // 处理输入变化
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // 处理复选框变化
  const handleGoalChange = (goal: string) => {
    setSelectedGoals((prev) => {
      if (prev.includes(goal)) {
        return prev.filter((g) => g !== goal)
      } else {
        return [...prev, goal]
      }
    })
  }

  // 保存数据
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const submitData = {
        ...formData,
        mainGoals: selectedGoals.join(','),
      }

      const res = await fetch('/api/ip-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submitData),
      })

      if (res.ok) {
        const data = await res.json()
        setFormData(data)
        setMessage({ type: 'success', text: '✅ 已保存' })
        // 3秒后清除提示
        setTimeout(() => setMessage(null), 3000)
      } else {
        setMessage({ type: 'error', text: '保存失败，请重试' })
      }
    } catch (error) {
      console.error('保存失败:', error)
      setMessage({ type: 'error', text: '保存失败，请重试' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-400">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* 标题 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">IP 画像管理</h1>
          <p className="text-slate-400">配置您的 IP 基本信息和人设定位</p>
        </div>

        {/* 提示消息 */}
        {message && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === 'success'
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-red-500/20 text-red-400 border border-red-500/30'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* IP 名称 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              IP 名称
            </label>
            <input
              type="text"
              name="ipName"
              value={formData.ipName}
              onChange={handleInputChange}
              placeholder="例如：张老师·亲子教育"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* 细分领域 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              细分领域
            </label>
            <input
              type="text"
              name="domain"
              value={formData.domain}
              onChange={handleInputChange}
              placeholder="例如：亲子教育、情感关系、职场沟通"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* 课程价格带 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              课程价格带
            </label>
            <input
              type="text"
              name="priceRange"
              value={formData.priceRange}
              onChange={handleInputChange}
              placeholder="例如：199–1999 元训练营"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
          </div>

          {/* 目标学员画像 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              目标学员画像
            </label>
            <textarea
              name="targetAudience"
              value={formData.targetAudience}
              onChange={handleInputChange}
              rows={4}
              placeholder="描述您的目标学员群体特征..."
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>

          {/* 主要目标（复选框组） */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              主要目标
            </label>
            <div className="flex flex-wrap gap-4">
              {GOAL_OPTIONS.map((goal) => (
                <label
                  key={goal}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedGoals.includes(goal)}
                    onChange={() => handleGoalChange(goal)}
                    className="w-5 h-5 rounded border-slate-600 bg-slate-800 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-0"
                  />
                  <span className="text-slate-300">{goal}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 核心卖点 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              核心卖点
            </label>
            <textarea
              name="coreSellingPoints"
              value={formData.coreSellingPoints}
              onChange={handleInputChange}
              rows={4}
              placeholder="描述您的核心卖点和差异化优势..."
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>

          {/* 人设调性 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              人设调性
            </label>
            <textarea
              name="toneAndStyle"
              value={formData.toneAndStyle}
              onChange={handleInputChange}
              rows={3}
              placeholder="例如：温柔、有力量、犀利、理性等"
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
            />
          </div>

          {/* 保存按钮 */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 px-6 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
            >
              {saving ? '保存中...' : '保存'}
            </button>
          </div>
        </form>

        {/* 返回首页链接 */}
        <div className="mt-8 text-center">
          <a href="/" className="text-slate-400 hover:text-emerald-400 transition-colors">
            ← 返回首页
          </a>
        </div>
      </div>
    </div>
  )
}



