import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const contract = await prisma.contract.findUnique({
      where: { id: params.id },
      include: {
        project: {
          select: {
            id: true,
            projectNumber: true,
            name: true,
            status: true,
          },
        },
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        invoices: {
          orderBy: {
            issuedAt: 'desc',
          },
        },
        payments: {
          orderBy: {
            paymentDate: 'desc',
          },
        },
        actualItems: {
          include: {
            estimatedItem: {
              select: {
                name: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    if (!contract) {
      return NextResponse.json(
        { error: '合同不存在' },
        { status: 404 }
      )
    }

    // 计算发票总额
    const totalInvoiceAmount = contract.invoices.reduce(
      (sum, invoice) => sum + Number(invoice.totalAmount),
      0
    )

    // 计算收付款总额
    const receiptTotal = contract.payments
      .filter((payment) => payment.type === 'RECEIPT')
      .reduce((sum, payment) => sum + Number(payment.amount), 0)

    const paymentTotal = contract.payments
      .filter((payment) => payment.type === 'PAYMENT')
      .reduce((sum, payment) => sum + Number(payment.amount), 0)

    return NextResponse.json({
      contract: {
        id: contract.id,
        contractNumber: contract.contractNumber,
        projectId: contract.projectId,
        project: {
          id: contract.project.id,
          projectNumber: contract.project.projectNumber,
          name: contract.project.name,
          status: contract.project.status,
        },
        type: contract.type,
        amount: contract.amount,
        counterparty: contract.counterparty,
        signedAt: contract.signedAt,
        effectiveDate: contract.effectiveDate,
        expiryDate: contract.expiryDate,
        status: contract.status,
        creator: {
          id: contract.creator.id,
          name: contract.creator.realName || contract.creator.email,
          email: contract.creator.email,
        },
      },
      invoices: contract.invoices.map((invoice) => ({
        id: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        counterparty: invoice.counterparty,
        amount: invoice.amount,
        taxRate: invoice.taxRate,
        taxAmount: invoice.taxAmount,
        totalAmount: invoice.totalAmount,
        issuedAt: invoice.issuedAt,
      })),
      payments: contract.payments.map((payment) => ({
        id: payment.id,
        paymentNumber: payment.paymentNumber,
        type: payment.type,
        amount: payment.amount,
        paymentDate: payment.paymentDate,
        counterparty: payment.counterparty,
        status: payment.status,
        remarks: payment.remarks,
      })),
      items: contract.actualItems.map((item) => ({
        id: item.id,
        type: item.type,
        sourceType: item.sourceType,
        name: item.name,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        estimatedItemName: item.estimatedItem?.name || null,
      })),
      statistics: {
        invoices: {
          count: contract.invoices.length,
          totalAmount: totalInvoiceAmount,
        },
        payments: {
          receiptCount: contract.payments.filter((p) => p.type === 'RECEIPT').length,
          paymentCount: contract.payments.filter((p) => p.type === 'PAYMENT').length,
          receiptTotal,
          paymentTotal,
          netBalance: receiptTotal - paymentTotal,
        },
        items: {
          count: contract.actualItems.length,
          totalAmount: contract.actualItems.reduce(
            (sum, item) => sum + Number(item.totalPrice),
            0
          ),
        },
      },
    })
  } catch (error) {
    console.error('获取合同详情失败:', error)
    return NextResponse.json(
      { error: '获取合同详情失败' },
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
      signedAt,
      effectiveDate,
      expiryDate,
      status,
    } = body

    // 检查合同是否存在
    const existingContract = await prisma.contract.findUnique({
      where: { id: params.id },
    })

    if (!existingContract) {
      return NextResponse.json(
        { error: '合同不存在' },
        { status: 404 }
      )
    }

    // 更新合同
    await prisma.contract.update({
      where: { id: params.id },
      data: {
        ...(counterparty && { counterparty }),
        ...(amount && { amount: parseFloat(amount) }),
        ...(signedAt && { signedAt: new Date(signedAt) }),
        ...(effectiveDate !== undefined && {
          effectiveDate: effectiveDate ? new Date(effectiveDate) : null,
        }),
        ...(expiryDate !== undefined && {
          expiryDate: expiryDate ? new Date(expiryDate) : null,
        }),
        ...(status && { status }),
      },
    })

    return NextResponse.json({
      success: true,
      message: '合同更新成功',
    })
  } catch (error) {
    console.error('更新合同失败:', error)
    return NextResponse.json(
      { error: '更新合同失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 检查合同是否存在
    const contract = await prisma.contract.findUnique({
      where: { id: params.id },
      include: {
        invoices: true,
        payments: true,
      },
    })

    if (!contract) {
      return NextResponse.json(
        { error: '合同不存在' },
        { status: 404 }
      )
    }

    // 检查是否有关联数据
    if (contract.invoices.length > 0 || contract.payments.length > 0) {
      return NextResponse.json(
        { error: '合同已有关联的发票或收付款记录，无法删除' },
        { status: 400 }
      )
    }

    // 删除合同
    await prisma.contract.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: '合同删除成功',
    })
  } catch (error) {
    console.error('删除合同失败:', error)
    return NextResponse.json(
      { error: '删除合同失败' },
      { status: 500 }
    )
  }
}
