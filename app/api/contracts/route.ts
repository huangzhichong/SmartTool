import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const status = searchParams.get('status')
    const projectId = searchParams.get('projectId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''

    const where: any = {}

    // 类型筛选
    if (type && type !== 'all') {
      where.type = type
    }

    // 状态筛选
    if (status && status !== 'all') {
      where.status = status
    }

    // 项目筛选
    if (projectId) {
      where.projectId = projectId
    }

    // 搜索筛选（合同编号、对手方）
    if (search) {
      where.OR = [
        { contractNumber: { contains: search, mode: 'insensitive' } },
        { counterparty: { contains: search, mode: 'insensitive' } },
      ]
    }

    // 获取总数
    const total = await prisma.contract.count({ where })

    // 获取合同列表
    const contracts = await prisma.contract.findMany({
      where,
      include: {
        project: {
          select: {
            id: true,
            projectNumber: true,
            name: true,
          },
        },
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        _count: {
          select: {
            invoices: true,
            payments: true,
            actualItems: true,
          },
        },
      },
      orderBy: {
        signedAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // 格式化合同数据
    const formattedContracts = contracts.map((contract) => ({
      id: contract.id,
      contractNumber: contract.contractNumber,
      projectId: contract.projectId,
      projectName: contract.project.name,
      projectNumber: contract.project.projectNumber,
      type: contract.type,
      amount: contract.amount,
      counterparty: contract.counterparty,
      signedAt: contract.signedAt,
      effectiveDate: contract.effectiveDate,
      expiryDate: contract.expiryDate,
      status: contract.status,
      creatorId: contract.createdBy,
      creatorName: contract.creator?.realName || contract.creator?.email || '未知',
      invoicesCount: contract._count.invoices,
      paymentsCount: contract._count.payments,
      itemsCount: contract._count.actualItems,
    }))

    return NextResponse.json({
      contracts: formattedContracts,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取合同列表失败:', error)
    return NextResponse.json(
      { error: '获取合同列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      projectId,
      type,
      amount,
      counterparty,
      signedAt,
      effectiveDate,
      expiryDate,
    } = body

    // 验证必填字段
    if (!projectId || !type || !amount || !counterparty || !signedAt) {
      return NextResponse.json(
        { error: '项目、合同类型、金额、对手方和签订时间为必填项' },
        { status: 400 }
      )
    }

    // 生成合同编号（格式：CONT-YYYY-MM-序号）
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    
    // 查询当月合同数量，生成序号
    const monthStart = new Date(year, now.getMonth(), 1)
    const monthEnd = new Date(year, now.getMonth() + 1, 0, 23, 59, 59, 999)
    
    const count = await prisma.contract.count({
      where: {
        createdAt: {
          gte: monthStart,
          lte: monthEnd,
        },
      },
    })
    
    const sequence = String(count + 1).padStart(3, '0')
    const contractNumber = `CONT-${year}-${month}-${sequence}`

    // 创建合同
    const contract = await prisma.contract.create({
      data: {
        contractNumber,
        projectId,
        type,
        amount: parseFloat(amount),
        counterparty,
        signedAt: new Date(signedAt),
        effectiveDate: effectiveDate ? new Date(effectiveDate) : null,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        status: 'DRAFT',
        createdBy: 'current-user-id', // TODO: 从session获取真实用户ID
      },
    })

    return NextResponse.json({
      success: true,
      contract,
      message: '合同创建成功',
    })
  } catch (error) {
    console.error('创建合同失败:', error)
    return NextResponse.json(
      { error: '创建合同失败' },
      { status: 500 }
    )
  }
}
