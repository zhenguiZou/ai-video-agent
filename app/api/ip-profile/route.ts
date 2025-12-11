import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/app/lib/prisma'

// GET /api/ip-profile - 获取 IP 画像
export async function GET() {
  try {
    // 获取第一条记录（系统只支持一个 IP）
    const ipProfile = await prisma.ipProfile.findFirst()
    return NextResponse.json(ipProfile)
  } catch (error) {
    console.error('获取 IP 画像失败:', error)
    return NextResponse.json({ error: '获取失败' }, { status: 500 })
  }
}

// POST /api/ip-profile - 创建或更新 IP 画像
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const {
      ipName,
      domain,
      priceRange,
      targetAudience,
      mainGoals,
      coreSellingPoints,
      toneAndStyle,
    } = body

    // 查找是否已有记录
    const existing = await prisma.ipProfile.findFirst()

    let ipProfile

    if (existing) {
      // 更新现有记录
      ipProfile = await prisma.ipProfile.update({
        where: { id: existing.id },
        data: {
          ipName,
          domain,
          priceRange,
          targetAudience,
          mainGoals,
          coreSellingPoints,
          toneAndStyle,
        },
      })
    } else {
      // 创建新记录
      ipProfile = await prisma.ipProfile.create({
        data: {
          ipName,
          domain,
          priceRange,
          targetAudience,
          mainGoals,
          coreSellingPoints,
          toneAndStyle,
        },
      })
    }

    return NextResponse.json(ipProfile)
  } catch (error) {
    console.error('保存 IP 画像失败:', error)
    return NextResponse.json({ error: '保存失败' }, { status: 500 })
  }
}



