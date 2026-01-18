import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // 获取最近7天的项目
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const recentProjects = await prisma.project.findMany({
      where: {
        createdAt: {
          gte: sevenDaysAgo,
        },
      },
      select: {
        id: true,
        projectNumber: true,
        name: true,
        managerName: true,
        status: true,
        budget: true,
        actualCost: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    })

    // 映射状态为中文
    const statusMap: Record<string, string> = {
      PENDING: '未审批',
      APPROVED: '立项通过',
      IN_PROGRESS: '建设中',
      COMPLETED: '完成',
    }

    const projects = recentProjects.map(project => ({
      ...project,
      status: statusMap[project.status] || project.status,
    }))

    return NextResponse.json({ projects })
  } catch (error) {
    console.error('获取最近项目失败:', error)
    return NextResponse.json(
      { error: '获取最近项目失败' },
      { status: 500 }
    )
  }
}
