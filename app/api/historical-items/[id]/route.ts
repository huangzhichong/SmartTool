import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 获取历史采购项详情
    const item = await prisma.historicalPurchaseItem.findUnique({
      where: { id: params.id },
    })

    if (!item) {
      return NextResponse.json(
        { error: '历史采购项不存在' },
        { status: 404 }
      )
    }

    // 获取该历史项的所有采购明细记录
    const records = await prisma.historicalPurchaseRecord.findMany({
      where: {
        historyItemId: params.id,
      },
      include: {
        purchaseItem: {
          include: {
            project: {
              select: {
                projectNumber: true,
                name: true,
              },
            },
            contract: {
              select: {
                contractNumber: true,
                type: true,
              },
            },
          },
        },
      },
      orderBy: {
        purchaseDate: 'desc',
      },
    })

    // 格式化明细记录
    const formattedRecords = records.map((record: any) => ({
      id: record.id,
      unitPrice: record.unitPrice,
      purchaseDate: record.purchaseDate,
      projectNumber: record.purchaseItem?.project?.projectNumber || null,
      projectName: record.purchaseItem?.project?.name || null,
      contractNumber: record.purchaseItem?.contract?.contractNumber || null,
      contractType: record.purchaseItem?.contract?.type || null,
    }))

    return NextResponse.json({
      item: {
        id: item.id,
        type: item.type,
        name: item.name,
        model: item.model,
        specification: item.specification,
        constructionFeature: item.constructionFeature,
        machineryFeature: item.machineryFeature,
        description: item.description,
        unit: item.unit,
        avgPrice: item.avgPrice,
        minPrice: item.minPrice,
        maxPrice: item.maxPrice,
        priceStdDev: item.priceStdDev,
        totalQuantity: item.totalQuantity,
        occurrenceCount: item.occurrenceCount,
        firstPurchaseDate: item.firstPurchaseDate,
        latestPurchaseDate: item.latestPurchaseDate,
        uniqueKey: item.uniqueKey,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
      },
      records: formattedRecords,
      statistics: {
        recordCount: formattedRecords.length,
        priceRange: {
          min: item.minPrice,
          max: item.maxPrice,
          avg: item.avgPrice,
        },
        frequency: item.occurrenceCount,
        timeRange: {
          first: item.firstPurchaseDate,
          latest: item.latestPurchaseDate,
        },
      },
    })
  } catch (error) {
    console.error('获取历史采购项详情失败:', error)
    return NextResponse.json(
      { error: '获取历史采购项详情失败' },
      { status: 500 }
    )
  }
}
