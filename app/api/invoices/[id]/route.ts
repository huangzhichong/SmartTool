import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoice = await prisma.invoice.findUnique({
      where: { id: params.id },
      include: {
        contract: {
          include: {
            project: {
              select: {
                projectNumber: true,
                name: true,
                status: true,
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
    })

    if (!invoice) {
      return NextResponse.json(
        { error: '发票不存在' },
        { status: 404 }
      )
    }

    // 查询关联的收付款记录
    const payments = await prisma.paymentRecord.findMany({
      where: { invoiceId: params.id },
      orderBy: { paymentDate: 'desc' },
    })

    // 查询关联的附件
    const attachments = await prisma.fileAttachment.findMany({
      where: {
        entityType: 'INVOICE',
        entityId: params.id,
        isActive: true,
      },
      orderBy: { uploadedAt: 'desc' },
    })

    // 计算收付款总额
    const receiptTotal = payments
      .filter((payment: any) => payment.type === 'RECEIPT')
      .reduce((sum: number, payment: any) => sum + Number(payment.amount), 0)

    const paymentTotal = payments
      .filter((payment: any) => payment.type === 'PAYMENT')
      .reduce((sum: number, payment: any) => sum + Number(payment.amount), 0)

    return NextResponse.json({
      invoice: {
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        contract: {
          id: invoice.contract.id,
          contractNumber: invoice.contract.contractNumber,
          type: invoice.contract.type,
          amount: invoice.contract.amount,
          project: {
            projectNumber: invoice.contract.project.projectNumber,
            name: invoice.contract.project.name,
            status: invoice.contract.project.status,
          },
        },
        counterparty: invoice.counterparty,
        amount: invoice.amount,
        taxRate: invoice.taxRate,
        taxAmount: invoice.taxAmount,
        totalAmount: invoice.totalAmount,
        issuedAt: invoice.issuedAt,
        creator: {
          id: invoice.creator.id,
          name: invoice.creator.realName || invoice.creator.email,
          email: invoice.creator.email,
        },
      },
      payments: payments.map((payment: any) => ({
        id: payment.id,
        paymentNumber: payment.paymentNumber,
        type: payment.type,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        counterparty: payment.counterparty,
        status: payment.status,
        remarks: payment.remarks,
      })),
      attachments: attachments.map((attachment: any) => ({
        id: attachment.id,
        fileName: attachment.fileName,
        fileSize: attachment.fileSize,
        mimeType: attachment.mimeType,
        filePath: attachment.filePath,
        uploadedAt: attachment.uploadedAt,
      })),
      statistics: {
        totalInvoiceAmount: Number(invoice.totalAmount),
        receiptTotal,
        paymentTotal,
        balance: Number(invoice.totalAmount) - paymentTotal,
        paymentsCount: payments.length,
      },
    })
  } catch (error) {
    console.error('获取发票详情失败:', error)
    return NextResponse.json(
      { error: '获取发票详情失败' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const {
      counterparty,
      amount,
      taxRate,
      issuedAt,
    } = body

    // 检查发票是否存在
    const existingInvoice = await prisma.invoice.findUnique({
      where: { id: params.id },
    })

    if (!existingInvoice) {
      return NextResponse.json(
        { error: '发票不存在' },
        { status: 404 }
      )
    }

    // 更新发票信息
    let updateData: any = {}

    if (counterparty) {
      updateData.counterparty = counterparty
    }

    if (amount !== undefined) {
      const amountValue = parseFloat(amount)
      const taxRateValue = taxRate ? parseFloat(taxRate) : Number(existingInvoice.taxRate)
      const taxAmount = amountValue * taxRateValue
      const totalAmount = amountValue + taxAmount

      updateData.amount = amountValue
      updateData.taxRate = taxRateValue
      updateData.taxAmount = taxAmount
      updateData.totalAmount = totalAmount
    }

    if (taxRate !== undefined && amount === undefined) {
      const taxRateValue = parseFloat(taxRate)
      const taxAmount = Number(existingInvoice.amount) * taxRateValue
      const totalAmount = Number(existingInvoice.amount) + taxAmount

      updateData.taxRate = taxRateValue
      updateData.taxAmount = taxAmount
      updateData.totalAmount = totalAmount
    }

    if (issuedAt) {
      updateData.issuedAt = new Date(issuedAt)
    }

    await prisma.invoice.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      message: '发票更新成功',
    })
  } catch (error) {
    console.error('更新发票失败:', error)
    return NextResponse.json(
      { error: '更新发票失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 查询关联的收付款记录
    const payments = await prisma.paymentRecord.findMany({
      where: { invoiceId: params.id },
    })

    // 检查是否有关联的收付款记录
    if (payments.length > 0) {
      return NextResponse.json(
        { error: '发票已有关联的收付款记录，无法删除' },
        { status: 400 }
      )
    }

    // 删除发票
    await prisma.invoice.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: '发票删除成功',
    })
  } catch (error) {
    console.error('删除发票失败:', error)
    return NextResponse.json(
      { error: '删除发票失败' },
      { status: 500 }
    )
  }
}
