import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // 获取预算与成本对比数据（最近10个项目）
    const projects = await prisma.project.findMany({
      select: {
        id: true,
        name: true,
        budget: true,
        actualCost: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    })

    const budgetComparisonData = projects.map(project => ({
      name: project.name.length > 10 ? project.name.substring(0, 10) + '...' : project.name,
      budget: Number(project.budget),
      actualCost: Number(project.actualCost),
    }))

    // 获取项目状态分布
    const statusStats = await prisma.project.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    })

    const statusMap: Record<string, string> = {
      PENDING: '未审批',
      APPROVED: '立项通过',
      IN_PROGRESS: '建设中',
      COMPLETED: '完成',
    }

    const statusDistributionData = statusStats.map(stat => ({
      name: statusMap[stat.status] || stat.status,
      value: stat._count.status,
      color: '',
    }))

    return NextResponse.json({
      budgetComparison: budgetComparisonData,
      statusDistribution: statusDistributionData,
    })
  } catch (error) {
    console.error('获取项目概览数据失败:', error)
    return NextResponse.json(
      { error: '获取项目概览数据失败' },
      { status: 500 }
    )
  }
}
