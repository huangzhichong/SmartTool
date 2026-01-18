import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const project = await prisma.project.findUnique({
      where: { id: params.id },
      include: {
        creator: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        manager: {
          select: {
            id: true,
            realName: true,
            email: true,
          },
        },
        contracts: {
          include: {
            _count: {
              select: {
                invoices: true,
                payments: true,
              },
            },
          },
          orderBy: {
            signedAt: 'desc',
          },
        },
        statusLogs: {
          include: {
            changer: {
              select: {
                realName: true,
              },
            },
          },
          orderBy: {
            changedAt: 'desc',
          },
        },
      },
    })

    if (!project) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    // 获取采购项统计
    const estimatedItems = await prisma.estimatedPurchaseItem.findMany({
      where: { projectId: project.id },
      orderBy: { createdAt: 'desc' },
    })

    const actualItems = await prisma.actualPurchaseItem.findMany({
      where: { projectId: project.id },
      include: {
        contract: {
          select: {
            contractNumber: true,
            type: true,
          },
        },
        estimatedItem: {
          select: {
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // 按类型统计预计采购项
    const estimatedByType = {
      GOODS: estimatedItems.filter((item) => item.type === 'GOODS'),
      CONSTRUCTION: estimatedItems.filter((item) => item.type === 'CONSTRUCTION'),
      MACHINERY: estimatedItems.filter((item) => item.type === 'MACHINERY'),
    }

    // 按类型统计实际采购项
    const actualByType = {
      GOODS: actualItems.filter((item) => item.type === 'GOODS'),
      CONSTRUCTION: actualItems.filter((item) => item.type === 'CONSTRUCTION'),
      MACHINERY: actualItems.filter((item) => item.type === 'MACHINERY'),
    }

    // 计算各项总和
    const estimatedTotal = estimatedItems.reduce((sum, item) => sum + Number(item.totalPrice), 0)
    const actualTotal = actualItems.reduce((sum, item) => sum + Number(item.totalPrice), 0)

    return NextResponse.json({
      project: {
        id: project.id,
        projectNumber: project.projectNumber,
        name: project.name,
        description: project.description,
        creator: {
          id: project.creator.id,
          name: project.creator.realName || project.creator.email,
          email: project.creator.email,
        },
        manager: project.manager ? {
          id: project.manager.id,
          name: project.manager.realName || project.manager.email,
          email: project.manager.email,
        } : null,
        managerName: project.managerName,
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
      },
      contracts: project.contracts.map((contract) => ({
        id: contract.id,
        contractNumber: contract.contractNumber,
        type: contract.type,
        amount: contract.amount,
        counterparty: contract.counterparty,
        signedAt: contract.signedAt,
        status: contract.status,
        invoicesCount: contract._count.invoices,
        paymentsCount: contract._count.payments,
      })),
      statusLogs: project.statusLogs.map((log) => ({
        id: log.id,
        oldStatus: log.oldStatus,
        newStatus: log.newStatus,
        changerName: log.changer?.realName || '未知',
        changedAt: log.changedAt,
        remarks: log.remarks,
      })),
      estimatedItems: estimatedItems.map((item) => ({
        id: item.id,
        type: item.type,
        name: item.name,
        model: item.model,
        description: item.description,
        specification: item.specification,
        constructionFeature: item.constructionFeature,
        machineryFeature: item.machineryFeature,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        historicalPriceRef: item.historicalPriceRef,
        isPriceFromHistory: item.isPriceFromHistory,
        createdAt: item.createdAt,
      })),
      actualItems: actualItems.map((item) => ({
        id: item.id,
        type: item.type,
        sourceType: item.sourceType,
        name: item.name,
        model: item.model,
        description: item.description,
        specification: item.specification,
        constructionFeature: item.constructionFeature,
        machineryFeature: item.machineryFeature,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        purchaseDate: item.purchaseDate,
        historicalPriceRef: item.historicalPriceRef,
        estimatedItemId: item.estimatedItemId,
        estimatedItemName: item.estimatedItem?.name || null,
        contract: item.contract ? {
          contractNumber: item.contract.contractNumber,
          type: item.contract.type,
        } : null,
        createdAt: item.createdAt,
      })),
      statistics: {
        estimated: {
          total: estimatedItems.length,
          byType: {
            goods: estimatedByType.GOODS.length,
            construction: estimatedByType.CONSTRUCTION.length,
            machinery: estimatedByType.MACHINERY.length,
          },
          totalCost: estimatedTotal,
          costByType: {
            goods: estimatedByType.GOODS.reduce((sum, item) => sum + Number(item.totalPrice), 0),
            construction: estimatedByType.CONSTRUCTION.reduce((sum, item) => sum + Number(item.totalPrice), 0),
            machinery: estimatedByType.MACHINERY.reduce((sum, item) => sum + Number(item.totalPrice), 0),
          },
        },
        actual: {
          total: actualItems.length,
          byType: {
            goods: actualByType.GOODS.length,
            construction: actualByType.CONSTRUCTION.length,
            machinery: actualByType.MACHINERY.length,
          },
          totalCost: actualTotal,
          costByType: {
            goods: actualByType.GOODS.reduce((sum, item) => sum + Number(item.totalPrice), 0),
            construction: actualByType.CONSTRUCTION.reduce((sum, item) => sum + Number(item.totalPrice), 0),
            machinery: actualByType.MACHINERY.reduce((sum, item) => sum + Number(item.totalPrice), 0),
          },
        },
      },
    })
  } catch (error) {
    console.error('获取项目详情失败:', error)
    return NextResponse.json(
      { error: '获取项目详情失败' },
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
      name,
      description,
      managerName,
      managerId,
      budget,
      estimatedDuration,
      estimatedCost,
      status,
      remarks,
    } = body

    // 检查项目是否存在
    const existingProject = await prisma.project.findUnique({
      where: { id: params.id },
    })

    if (!existingProject) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    // 如果变更状态，记录状态日志
    if (status && status !== existingProject.status) {
      await prisma.projectStatusLog.create({
        data: {
          projectId: params.id,
          oldStatus: existingProject.status,
          newStatus: status,
          changedBy: 'current-user-id', // TODO: 从session获取
          remarks,
        },
      })

      // 根据新状态设置相应时间戳
      const updateData: any = { status }
      
      if (status === 'APPROVED') {
        updateData.approvedAt = new Date()
        updateData.isEstimatedLocked = true
      } else if (status === 'IN_PROGRESS') {
        updateData.startedAt = new Date()
      } else if (status === 'COMPLETED') {
        updateData.completedAt = new Date()
        if (existingProject.startedAt) {
          const actualDuration = Math.floor(
            (new Date().getTime() - existingProject.startedAt.getTime()) / (1000 * 60 * 60 * 24)
          )
          updateData.actualDuration = actualDuration
          if (existingProject.estimatedDuration) {
            updateData.durationDifference = actualDuration - existingProject.estimatedDuration
          }
        }
      }

      await prisma.project.update({
        where: { id: params.id },
        data: updateData,
      })
    } else {
      // 只更新基本信息
      await prisma.project.update({
        where: { id: params.id },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(managerName && { managerName }),
          ...(managerId !== undefined && { managerId: managerId || null }),
          ...(budget && { budget: parseFloat(budget) }),
          ...(estimatedDuration !== undefined && {
            estimatedDuration: estimatedDuration ? parseInt(estimatedDuration) : null,
          }),
          ...(estimatedCost !== undefined && {
            estimatedCost: estimatedCost ? parseFloat(estimatedCost) : 0,
          }),
        },
      })
    }

    return NextResponse.json({
      success: true,
      message: '项目更新成功',
    })
  } catch (error) {
    console.error('更新项目失败:', error)
    return NextResponse.json(
      { error: '更新项目失败' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 检查项目是否存在
    const project = await prisma.project.findUnique({
      where: { id: params.id },
    })

    if (!project) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    // 检查项目状态，只有"未审批"状态的项目可以删除
    if (project.status !== 'PENDING') {
      return NextResponse.json(
        { error: '只有"未审批"状态的项目可以删除' },
        { status: 400 }
      )
    }

    // 删除项目（级联删除相关数据）
    await prisma.project.delete({
      where: { id: params.id },
    })

    return NextResponse.json({
      success: true,
      message: '项目删除成功',
    })
  } catch (error) {
    console.error('删除项目失败:', error)
    return NextResponse.json(
      { error: '删除项目失败' },
      { status: 500 }
    )
  }
}
