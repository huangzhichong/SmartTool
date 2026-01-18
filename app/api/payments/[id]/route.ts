import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const payment = await prisma.paymentRecord.findUnique({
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
        invoice: {
          select: {
            id: true,
            invoiceNumber: true,
            counterparty: true,
            amount: true,
            taxRate: true,
            taxAmount: true,
            totalAmount: true,
            issuedAt: true,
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
    })

    if (!payment) {
      return NextResponse.json(
        { error: '收付款记录不存在' },
        { status: 404 }
      )
    }

    // 查询关联的附件
    const attachments = await prisma.fileAttachment.findMany({
      where: {
        entityType: 'PAYMENT',
        entityId: params.id,
        isActive: true,
      },
      orderBy: { uploadedAt: 'desc' },
    })

    return NextResponse.json({
      payment: {
        id: payment.id,
        paymentNumber: payment.paymentNumber,
        type: payment.type,
        contract: {
          id: payment.contract.id,
          contractNumber: payment.contract.contractNumber,
          type: payment.contract.type,
          amount: payment.contract.amount,
          project: {
            projectNumber: payment.contract.project.projectNumber,
            name: payment.contract.project.name,
            status: payment.contract.project.status,
          },
        },
        invoice: payment.invoice ? {
          id: payment.invoice.id,
          invoiceNumber: payment.invoice.invoiceNumber,
          counterparty: payment.invoice.counterparty,
          amount: payment.invoice.amount,
          taxRate: payment.invoice.taxRate,
          taxAmount: payment.invoice.taxAmount,
          totalAmount: payment.invoice.totalAmount,
          issuedAt: payment.invoice.issuedAt,
        } : null,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        counterparty: payment.counterparty,
        remarks: payment.remarks,
        status: payment.status,
        verifiedBy: payment.verifiedBy,
        verifiedByName: payment.verifier?.realName || payment.verifier?.email || null,
        verifiedAt: payment.verifiedAt,
        creator: {
          id: payment.creator.id,
          name: payment.creator.realName || payment.creator.email,
          email: payment.creator.email,
        },
        createdAt: payment.createdAt,
        updatedAt: payment.updatedAt,
      },
      attachments: attachments.map((attachment: any) => ({
        id: attachment.id,
        fileName: attachment.fileName,
        fileSize: attachment.fileSize,
        mimeType: attachment.mimeType,
        filePath: attachment.filePath,
        uploadedAt: attachment.uploadedAt,
      })),
    })
  } catch (error) {
    console.error('获取收付款记录详情失败:', error)
    return NextResponse.json(
      { error: '获取收付款记录详情失败' },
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
      type,
      amount,
      paymentDate,
      counterparty,
      remarks,
      status,
    } = body

    // 检查收付款记录是否存在
    const existingPayment = await prisma.paymentRecord.findUnique({
      where: { id: params.id },
    })

    if (!existingPayment) {
      return NextResponse.json(
        { error: '收付款记录不存在' },
        { status: 404 }
      )
    }

    // 更新收付款记录
    let updateData: any = {}

    if (type) {
      updateData.type = type
    }

    if (amount !== undefined) {
      updateData.amount = parseFloat(amount)
    }

    if (paymentDate) {
      updateData.paymentDate = new Date(paymentDate)
    }

    if (counterparty) {
      updateData.counterparty = counterparty
    }

    if (remarks !== undefined) {
      updateData.remarks = remarks
    }

    // 状态变更处理
    if (status === 'VERIFIED' && existingPayment.status === 'PENDING') {
      updateData.status = 'VERIFIED'
      updateData.verifiedBy = 'current-user-id' // TODO: 从session获取真实用户ID
      updateData.verifiedAt = new Date()
    } else if (status && status !== 'VERIFIED') {
      updateData.status = status
    }

    await prisma.paymentRecord.update({
      where: { id: params.id },
      data: updateData,
    })

    return NextResponse.json({
      success: true,
      message: '收付款记录更新成功',
    })
  } catch (error) {
    console.error('更新收付款记录失败:', error)
    return NextResponse.json(
      { error: '更新收付款记录失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 检查收付款记录是否存在
    const payment = await prisma.paymentRecord.findUnique({
      where: { id: params.id },
    })

    if (!payment) {
      return NextResponse.json(
        { error: '收付款记录不存在' },
        { status: 404 }
      )
    }

    // 已核对的收付款记录不允许删除
    if (payment.status === 'VERIFIED') {
      return NextResponse.json(
        { error: '已核对的收付款记录无法删除' },
        { status: 400 }
      )
    }

    // 删除收付款记录
    await prisma.paymentRecord.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: '收付款记录删除成功',
    })
  } catch (error) {
    console.error('删除收付款记录失败:', error)
    return NextResponse.json(
      { error: '删除收付款记录失败' },
      { status: 500 }
    )
  }
}
