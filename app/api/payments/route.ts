import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// 生成收付款编号
function generatePaymentNumber() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `PAY-${year}-${month}-${day}-${random}`
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const contractId = searchParams.get('contractId')
    const invoiceId = searchParams.get('invoiceId')
    const type = searchParams.get('type')
    const status = searchParams.get('status')
    const projectId = searchParams.get('projectId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''

    const where: any = {}

    // 合同筛选
    if (contractId) {
      where.contractId = contractId
    }

    // 发票筛选
    if (invoiceId) {
      where.invoiceId = invoiceId
    }

    // 类型筛选（收款/付款）
    if (type) {
      where.type = type
    }

    // 状态筛选
    if (status) {
      where.status = status
    }

    // 项目筛选（通过关联合同）
    if (projectId) {
      where.contract = {
        projectId,
      }
    }

    // 搜索筛选（收付款编号、对手方）
    if (search) {
      where.OR = [
        { paymentNumber: { contains: search, mode: 'insensitive' } },
        { counterparty: { contains: search, mode: 'insensitive' } },
      ]
    }

    // 获取总数
    const total = await prisma.paymentRecord.count({ where })

    // 获取收付款记录列表
    const payments = await prisma.paymentRecord.findMany({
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
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            amount: true,
            totalAmount: true,
          },
        },
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        verifier: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
      },
      orderBy: {
        paymentDate: 'desc',
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    // 格式化收付款记录数据
    const formattedPayments = payments.map((payment: any) => ({
      id: payment.id,
      paymentNumber: payment.paymentNumber,
      type: payment.type,
      contractId: payment.contractId,
      contractNumber: payment.contract.contractNumber,
      contractType: payment.contract.type,
      contractAmount: payment.contract.amount,
      projectId: payment.contract.projectId,
      projectName: payment.contract.project.name,
      projectNumber: payment.contract.project.projectNumber,
      invoiceId: payment.invoiceId,
      invoiceNumber: payment.invoice?.invoiceNumber || null,
      invoiceAmount: payment.invoice?.totalAmount || null,
      amount: payment.amount,
      paymentDate: payment.paymentDate,
      counterparty: payment.counterparty,
      remarks: payment.remarks,
      status: payment.status,
      creatorId: payment.createdBy,
      creatorName: payment.creator?.realName || payment.creator?.email || '未知',
      verifiedBy: payment.verifiedBy,
      verifiedByName: payment.verifier?.realName || payment.verifier?.email || null,
      verifiedAt: payment.verifiedAt,
    }))

    return NextResponse.json({
      payments: formattedPayments,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('获取收付款记录列表失败:', error)
    return NextResponse.json(
      { error: '获取收付款记录列表失败' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      contractId,
      invoiceId,
      type,
      amount,
      paymentDate,
      counterparty,
      remarks,
    } = body

    // 验证必填字段
    if (!contractId || !type || !amount || !paymentDate || !counterparty) {
      return NextResponse.json(
        { error: '合同、类型、金额、收付款日期和对手方为必填项' },
        { status: 400 }
      )
    }

    // 如果提供了发票ID，验证发票是否存在
    if (invoiceId) {
      const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
      })

      if (!invoice) {
        return NextResponse.json(
          { error: '发票不存在' },
          { status: 404 }
        )
      }
    }

    // 创建收付款记录
    const payment = await prisma.paymentRecord.create({
      data: {
        paymentNumber: generatePaymentNumber(),
        contractId,
        invoiceId,
        type,
        amount: parseFloat(amount),
        paymentDate: new Date(paymentDate),
        counterparty,
        remarks,
        status: 'PENDING',
        createdBy: 'current-user-id', // TODO: 从session获取真实用户ID
      },
    })

    return NextResponse.json({
      success: true,
      payment,
      message: '收付款记录创建成功',
    })
  } catch (error) {
    console.error('创建收付款记录失败:', error)
    return NextResponse.json(
      { error: '创建收付款记录失败' },
      { status: 500 }
    )
  }
}
