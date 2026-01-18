import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''

    const where: any = {}

    // 状态筛选
    if (status && status !== 'all') {
      where.status = status
    }

    // 搜索筛选（项目编号、名称、项目经理）
    if (search) {
      where.OR = [
        { projectNumber: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { managerName: { contains: search, mode: 'insensitive' } },
      ]
    }

    // 获取总数
    const total = await prisma.project.count({ where })

    // 获取项目列表
    const projects = await prisma.project.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        _count: {
          select: {
            contracts: true,
            estimatedItems: true,
            actualItems: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // 格式化项目数据
    const formattedProjects = projects.map((project) => ({
      id: project.id,
      projectNumber: project.projectNumber,
      name: project.name,
      description: project.description,
      creatorId: project.creatorId,
      creatorName: project.creator?.realName || project.creator?.email || '未知',
      managerName: project.managerName,
      managerId: project.managerId,
      status: project.status,
      budget: project.budget,
      estimatedDuration: project.estimatedDuration,
      estimatedCost: project.estimatedCost,
      actualCost: project.actualCost,
      createdAt: project.createdAt,
      approvedAt: project.approvedAt,
      startedAt: project.startedAt,
      completedAt: project.completedAt,
      actualDuration: project.actualDuration,
      durationDifference: project.durationDifference,
      isEstimatedLocked: project.isEstimatedLocked,
      contractsCount: project._count.contracts,
      estimatedItemsCount: project._count.estimatedItems,
      actualItemsCount: project._count.actualItems,
    }))

    return NextResponse.json({
      projects: formattedProjects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取项目列表失败:', error)
    return NextResponse.json(
      { error: '获取项目列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      description,
      managerName,
      managerId,
      budget,
      estimatedDuration,
      estimatedCost,
    } = body

    // 验证必填字段
    if (!name || !managerName || !budget) {
      return NextResponse.json(
        { error: '项目名称、项目经理和立项预算为必填项' },
        { status: 400 }
      )
    }

    // 获取当前用户（从cookie中）
    const cookieStore = request.cookies.get('session')
    if (!cookieStore) {
      return NextResponse.json({ error: '未登录' }, { status: 401 })
    }

    // 生成项目编号（格式：PROJ-YYYY-MM-序号）
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    
    // 查询当月项目数量，生成序号
    const monthStart = new Date(year, now.getMonth(), 1)
    const monthEnd = new Date(year, now.getMonth() + 1, 0, 23, 59, 59, 999)
    
    const count = await prisma.project.count({
      where: {
        createdAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    })
    
    const sequence = String(count + 1).padStart(3, '0')
    const projectNumber = `PROJ-${year}-${month}-${sequence}`

    // 创建项目
    const project = await prisma.project.create({
      data: {
        projectNumber,
        name,
        description,
        creatorId: 'current-user-id', // TODO: 从session获取真实用户ID
        managerName,
        managerId,
        status: 'PENDING',
        budget: parseFloat(budget),
        estimatedDuration: estimatedDuration ? parseInt(estimatedDuration) : null,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : 0,
      },
    })

    return NextResponse.json({
      success: true,
      project,
      message: '项目创建成功',
    })
  } catch (error) {
    console.error('创建项目失败:', error)
    return NextResponse.json(
      { error: '创建项目失败' },
      { status: 500 }
    )
  }
}
