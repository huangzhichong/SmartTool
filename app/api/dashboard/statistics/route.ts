import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    // 获取项目统计
    const projectStats = await prisma.project.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    })

    const projectCount = projectStats.reduce((sum, item) => sum + item._count.status, 0)
    const pendingCount = projectStats.find(s => s.status === 'PENDING')?._count.status || 0
    const approvedCount = projectStats.find(s => s.status === 'APPROVED')?._count.status || 0
    const inProgressCount = projectStats.find(s => s.status === 'IN_PROGRESS')?._count.status || 0
    const completedCount = projectStats.find(s => s.status === 'COMPLETED')?._count.status || 0

    // 获取合同统计
    const contractStats = await prisma.contract.groupBy({
      by: ['type'],
      _sum: {
        amount: true,
      },
    })

    const contractCount = contractStats.reduce((sum, item) => {
      const amount = item._sum.amount
      return sum + (amount ? Number(amount) : 0)
    }, 0)
    const purchaseContractAmount = contractStats.find(s => s.type === 'PURCHASE')?._sum.amount || 0
    const saleContractAmount = contractStats.find(s => s.type === 'SALE')?._sum.amount || 0

    // 获取发票统计
    const invoiceStats = await prisma.invoice.aggregate({
      _count: true,
      _sum: {
        amount: true,
        totalAmount: true,
      },
    })

    // 获取收付款统计
    const paymentStats = await prisma.paymentRecord.groupBy({
      by: ['type'],
      _sum: {
        amount: true,
      },
    })

    const receiptTotal = paymentStats.find(s => s.type === 'RECEIPT')?._sum.amount || 0
    const paymentTotal = paymentStats.find(s => s.type === 'PAYMENT')?._sum.amount || 0
    const netBalance = Number(receiptTotal || 0) - Number(paymentTotal || 0)

    return NextResponse.json({
      projects: {
        total: projectCount,
        pending: pendingCount,
        approved: approvedCount,
        inProgress: inProgressCount,
        completed: completedCount,
      },
      contracts: {
        total: contractCount,
        purchaseAmount: purchaseContractAmount,
        saleAmount: saleContractAmount,
      },
      invoices: {
        count: invoiceStats._count,
        amount: invoiceStats._sum.amount || 0,
        totalAmount: invoiceStats._sum.totalAmount || 0,
      },
      payments: {
        receiptTotal,
        paymentTotal,
        netBalance,
      },
    })
  } catch (error) {
    console.error('获取统计数据失败:', error)
    return NextResponse.json(
      { error: '获取统计数据失败' },
      { status: 500 }
    )
  }
}
