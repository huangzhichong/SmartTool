import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    const where: any = {}

    // 类型筛选
    if (type) {
      where.type = type
    }

    // 搜索筛选（采购项名称）
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive',
      }
    }

    // 获取总数
    const total = await prisma.historicalPurchaseItem.count({ where })

    // 获取历史采购项列表
    const items = await prisma.historicalPurchaseItem.findMany({
      where,
      orderBy: {
        latestPurchaseDate: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // 格式化数据
    const formattedItems = items.map((item) => ({
      id: item.id,
      type: item.type,
      name: item.name,
      model: item.model,
      specification: item.specification,
      constructionFeature: item.constructionFeature,
      machineryFeature: item.machineryFeature,
      unit: item.unit,
      avgPrice: item.avgPrice,
      minPrice: item.minPrice,
      maxPrice: item.maxPrice,
      priceStdDev: item.priceStdDev,
      totalQuantity: item.totalQuantity,
      occurrenceCount: item.occurrenceCount,
      firstPurchaseDate: item.firstPurchaseDate,
      latestPurchaseDate: item.latestPurchaseDate,
    }))

    return NextResponse.json({
      items: formattedItems,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取历史采购项列表失败:', error)
    return NextResponse.json(
      { error: '获取历史采购项列表失败' },
      { status: 500 }
    )
  }
}
