import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const itemType = searchParams.get('itemType')
    const projectId = searchParams.get('projectId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''

    let items: any[] = []
    let total = 0

    if (type === 'estimated' || type === 'all') {
      const estimatedWhere: any = {}

      // 项目筛选
      if (projectId) {
        estimatedWhere.projectId = projectId
      }

      // 类型筛选
      if (itemType && itemType !== 'all') {
        estimatedWhere.type = itemType
      }

      // 搜索筛选
      if (search) {
        estimatedWhere.OR = [
          { name: { contains: search, mode: 'insensitive' } },
        ]
      }

      const estimatedItems = await prisma.estimatedPurchaseItem.findMany({
        where: estimatedWhere,
        include: {
          project: {
            select: {
              projectNumber: true,
              name: true,
              status: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      })

      items = [
        ...items,
        ...estimatedItems.map((item) => ({
          id: item.id,
          itemType: 'estimated',
          type: item.type,
          name: item.name,
          model: item.model,
          description: item.description,
          specification: item.specification,
          constructionFeature: item.constructionFeature,
          machineryFeature: item.machineryFeature,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          projectId: item.projectId,
          project: {
            projectNumber: item.project.projectNumber,
            name: item.project.name,
            status: item.project.status,
          },
          isPriceFromHistory: item.isPriceFromHistory,
          createdAt: item.createdAt,
        })),
      ]
    }

    if (type === 'actual' || type === 'all') {
      const actualWhere: any = {}

      // 项目筛选
      if (projectId) {
        actualWhere.projectId = projectId
      }

      // 类型筛选
      if (itemType && itemType !== 'all') {
        actualWhere.type = itemType
      }

      // 搜索筛选
      if (search) {
        actualWhere.OR = [
          { name: { contains: search, mode: 'insensitive' } },
        ]
      }

      const actualItems = await prisma.actualPurchaseItem.findMany({
        where: actualWhere,
        include: {
          project: {
            select: {
              projectNumber: true,
              name: true,
              status: true,
            },
          },
          contract: {
            select: {
              contractNumber: true,
              type: true,
            },
          },
          estimatedItem: {
            select: {
              name: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      })

      items = [
        ...items,
        ...actualItems.map((item) => ({
          id: item.id,
          itemType: 'actual',
          type: item.type,
          sourceType: item.sourceType,
          name: item.name,
          model: item.model,
          description: item.description,
          specification: item.specification,
          constructionFeature: item.constructionFeature,
          machineryFeature: item.machineryFeature,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          purchaseDate: item.purchaseDate,
          projectId: item.projectId,
          project: {
            projectNumber: item.project.projectNumber,
            name: item.project.name,
            status: item.project.status,
          },
          contract: item.contract ? {
            contractNumber: item.contract.contractNumber,
            type: item.contract.type,
          } : null,
          estimatedItemName: item.estimatedItem?.name || null,
          createdAt: item.createdAt,
        })),
      ]
    }

    total = items.length

    // 分页处理
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedItems = items.slice(startIndex, endIndex)

    return NextResponse.json({
      items: paginatedItems,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取采购项列表失败:', error)
    return NextResponse.json(
      { error: '获取采购项列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      itemType,
      projectId,
      type,
      name,
      model,
      description,
      specification,
      constructionFeature,
      machineryFeature,
      quantity,
      unit,
      unitPrice,
      sourceType,
      purchaseDate,
      estimatedItemId,
    } = body

    // 验证必填字段
    if (!itemType || !projectId || !type || !name || !quantity || !unit || !unitPrice) {
      return NextResponse.json(
        { error: '采购项类型、项目、类型、名称、数量、单位和单价为必填项' },
        { status: 400 }
      )
    }

    let item

    if (itemType === 'estimated') {
      // 创建预计采购项
      item = await prisma.estimatedPurchaseItem.create({
        data: {
          projectId,
          type,
          name,
          ...(model && { model }),
          ...(description && { description }),
          ...(specification && { specification }),
          ...(constructionFeature && { constructionFeature }),
          ...(machineryFeature && { machineryFeature }),
          quantity: parseFloat(quantity),
          unit,
          unitPrice: parseFloat(unitPrice),
          isPriceFromHistory: false,
          createdBy: 'current-user-id', // TODO: 从session获取真实用户ID
        },
      })
    } else if (itemType === 'actual') {
      // 创建实际采购项
      item = await prisma.actualPurchaseItem.create({
        data: {
          projectId,
          type,
          sourceType: sourceType || 'MANUAL',
          name,
          ...(model && { model }),
          ...(description && { description }),
          ...(specification && { specification }),
          ...(constructionFeature && { constructionFeature }),
          ...(machineryFeature && { machineryFeature }),
          quantity: parseFloat(quantity),
          unit,
          unitPrice: parseFloat(unitPrice),
          ...(purchaseDate && { purchaseDate: new Date(purchaseDate) }),
          ...(estimatedItemId && { estimatedItemId }),
          createdBy: 'current-user-id', // TODO: 从session获取真实用户ID
        },
      })
    }

    return NextResponse.json({
      success: true,
      item,
      message: '采购项创建成功',
    })
  } catch (error) {
    console.error('创建采购项失败:', error)
    return NextResponse.json(
      { error: '创建采购项失败' },
      { status: 500 }
    )
  }
}
