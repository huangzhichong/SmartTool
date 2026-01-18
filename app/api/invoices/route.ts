import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contractId = searchParams.get('contractId')
    const projectId = searchParams.get('projectId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''

    const where: any = {}

    // 合同筛选
    if (contractId) {
      where.contractId = contractId
    }

    // 项目筛选（通过关联合同）
    if (projectId) {
      where.contract = {
        projectId,
      }
    }

    // 搜索筛选（发票号码、对手方）
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search, mode: 'insensitive' } },
        { counterparty: { contains: search, mode: 'insensitive' } },
      ]
    }

    // 获取总数
    const total = await prisma.invoice.count({ where })

    // 获取发票列表
    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        contract: {
          select: {
            id: true,
            contractNumber: true,
            type: true,
            amount: true,
            projectId: true,
            project: {
              select: {
                projectNumber: true,
                name: true,
              },
            },
          },
        },
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
      },
      orderBy: {
        issuedAt: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // 格式化发票数据
    const formattedInvoices = invoices.map((invoice) => ({
      id: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      contractId: invoice.contractId,
      contractNumber: invoice.contract.contractNumber,
      contractType: invoice.contract.type,
      contractAmount: invoice.contract.amount,
      projectId: invoice.contract.projectId,
      projectName: invoice.contract.project.name,
      projectNumber: invoice.contract.project.projectNumber,
      counterparty: invoice.counterparty,
      amount: invoice.amount,
      taxRate: invoice.taxRate,
      taxAmount: invoice.taxAmount,
      totalAmount: invoice.totalAmount,
      issuedAt: invoice.issuedAt,
      creatorId: invoice.createdBy,
      creatorName: invoice.creator?.realName || invoice.creator?.email || '未知',
    }))

    return NextResponse.json({
      invoices: formattedInvoices,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取发票列表失败:', error)
    return NextResponse.json(
      { error: '获取发票列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      contractId,
      invoiceNumber,
      counterparty,
      amount,
      taxRate,
      issuedAt,
    } = body

    // 验证必填字段
    if (!contractId || !invoiceNumber || !counterparty || !amount || !issuedAt) {
      return NextResponse.json(
        { error: '合同、发票号码、对手方、发票金额和开票日期为必填项' },
        { status: 400 }
      )
    }

    // 检查发票号码是否重复
    const existingInvoice = await prisma.invoice.findUnique({
      where: { invoiceNumber },
    })

    if (existingInvoice) {
      return NextResponse.json(
        { error: '发票号码已存在' },
        { status: 400 }
      )
    }

    // 计算税额和价税合计
    const taxRateValue = taxRate ? parseFloat(taxRate) : 0.13
    const amountValue = parseFloat(amount)
    const taxAmount = amountValue * taxRateValue
    const totalAmount = amountValue + taxAmount

    // 创建发票
    const invoice = await prisma.invoice.create({
      data: {
        contractId,
        invoiceNumber,
        counterparty,
        amount: amountValue,
        taxRate: taxRateValue,
        taxAmount,
        totalAmount,
        issuedAt: new Date(issuedAt),
        createdBy: 'current-user-id', // TODO: 从session获取真实用户ID
      },
    })

    return NextResponse.json({
      success: true,
      invoice,
      message: '发票创建成功',
    })
  } catch (error) {
    console.error('创建发票失败:', error)
    return NextResponse.json(
      { error: '创建发票失败' },
      { status: 500 }
    )
  }
}
