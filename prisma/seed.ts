import { PrismaClient, UserRole, UserStatus, ProjectStatus, ContractType, ContractStatus, PaymentType, PaymentStatus, PurchaseItemType, PurchaseSource, AttachmentType, ExcelImportType, ImportStatus } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

// 生成随机日期
function randomDate(start: Date, end: Date) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()))
}

// 生成随机金额
function randomAmount(min: number, max: number) {
  return Number((Math.random() * (max - min) + min).toFixed(2))
}

// 生成随机编号
function generateProjectNumber(month: number, index: number) {
  const year = new Date().getFullYear()
  return `PROJ-${year}-${String(month).padStart(2, '0')}-${String(index).padStart(3, '0')}`
}

function generateContractNumber(month: number, index: number) {
  const year = new Date().getFullYear()
  return `CONT-${year}-${String(month).padStart(2, '0')}-${String(index).padStart(3, '0')}`
}

function generateInvoiceNumber(index: number) {
  const year = new Date().getFullYear()
  return `INV-${year}-${String(index).padStart(6, '0')}`
}

function generatePaymentNumber(month: number, index: number) {
  const year = new Date().getFullYear()
  return `PAY-${year}-${String(month).padStart(2, '0')}-${String(index).padStart(3, '0')}`
}

async function main() {
  console.log('🌱 开始生成初始化数据...')

  // 清空现有数据（按依赖关系逆序删除）
  console.log('🗑️  清空现有数据...')
  await prisma.historicalPurchaseRecord.deleteMany()
  await prisma.historicalPurchaseItem.deleteMany()
  await prisma.actualPurchaseItem.deleteMany()
  await prisma.estimatedPurchaseItem.deleteMany()
  await prisma.fileAttachment.deleteMany()
  await prisma.excelImportLog.deleteMany()
  await prisma.systemLog.deleteMany()
  await prisma.paymentRecord.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.projectStatusLog.deleteMany()
  await prisma.project.deleteMany()
  await prisma.menu.deleteMany()
  await prisma.session.deleteMany()
  await prisma.user.deleteMany()

  // ============================================
  // 1. 创建用户数据（15条）
  // ============================================
  console.log('👤 创建用户数据...')
  const hashedPassword = await hash('password123', 12)

  const users = await Promise.all([
    // 管理员
    prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@smarttool.com',
        realName: '系统管理员',
        password: hashedPassword,
        role: UserRole.ADMIN,
        department: '技术部',
        phone: '13800138000',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        status: UserStatus.ACTIVE,
      }
    }),
    // 项目经理（5个）
    ...Array.from({ length: 5 }, (_, i) => prisma.user.create({
      data: {
        username: `pm${i + 1}`,
        email: `pm${i + 1}@smarttool.com`,
        realName: `项目经理${i + 1}`,
        password: hashedPassword,
        role: UserRole.PROJECT_MANAGER,
        department: ['项目部', '工程部', '运营部', '市场部', '技术部'][i],
        phone: `138001380${String(i + 1).padStart(2, '0')}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=pm${i + 1}`,
        status: UserStatus.ACTIVE,
      }
    })),
    // 一般人员（7个）
    ...Array.from({ length: 7 }, (_, i) => prisma.user.create({
      data: {
        username: `staff${i + 1}`,
        email: `staff${i + 1}@smarttool.com`,
        realName: `员工${i + 1}`,
        password: hashedPassword,
        role: UserRole.STAFF,
        department: ['技术部', '财务部', '人事部', '采购部', '工程部', '项目部', '运营部'][i],
        phone: `138001381${String(i + 1).padStart(2, '0')}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=staff${i + 1}`,
        status: i < 6 ? UserStatus.ACTIVE : UserStatus.INACTIVE,
      }
    })),
    // 查看人员（2个）
    ...Array.from({ length: 2 }, (_, i) => prisma.user.create({
      data: {
        username: `viewer${i + 1}`,
        email: `viewer${i + 1}@smarttool.com`,
        realName: `查看人员${i + 1}`,
        password: hashedPassword,
        role: UserRole.VIEWER,
        department: '管理层',
        phone: `138001382${String(i + 1).padStart(2, '0')}`,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=viewer${i + 1}`,
        status: UserStatus.ACTIVE,
      }
    }))
  ])

  console.log(`✅ 创建了 ${users.length} 个用户`)

  // ============================================
  // 2. 创建会话数据（20条）
  // ============================================
  console.log('🔐 创建会话数据...')
  const sessions = await Promise.all(
    Array.from({ length: 20 }, (_, i) => {
      const user = users[i % users.length]
      const expiresAt = new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000) // 7天内过期
      return prisma.session.create({
        data: {
          userId: user.id,
          token: `session_token_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
          expiresAt,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${sessions.length} 个会话`)

  // ============================================
  // 3. 创建菜单数据（25条）
  // ============================================
  console.log('📋 创建菜单数据...')
  const menus = await Promise.all([
    // 一级菜单
    prisma.menu.create({
      data: {
        menuName: '项目管理',
        menuIcon: 'folder',
        menuPath: '/projects',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '合同管理',
        menuIcon: 'file-text',
        menuPath: '/contracts',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '发票管理',
        menuIcon: 'receipt',
        menuPath: '/invoices',
        menuOrder: 3,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '收付款管理',
        menuIcon: 'credit-card',
        menuPath: '/payments',
        menuOrder: 4,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '采购管理',
        menuIcon: 'shopping-cart',
        menuPath: '/purchase',
        menuOrder: 5,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '历史采购',
        menuIcon: 'history',
        menuPath: '/history',
        menuOrder: 6,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        menuName: '系统管理',
        menuIcon: 'settings',
        menuPath: '/system',
        menuOrder: 7,
        isVisible: true,
        requiredRole: 'ADMIN',
      }
    }),
  ])

  // 获取一级菜单ID，创建二级菜单
  const projectMenu = menus[0]
  const contractMenu = menus[1]
  const invoiceMenu = menus[2]
  const paymentMenu = menus[3]
  const purchaseMenu = menus[4]
  const historyMenu = menus[5]
  const systemMenu = menus[6]

  const subMenus = await Promise.all([
    // 项目管理子菜单
    prisma.menu.create({
      data: {
        parentId: projectMenu.id,
        menuName: '项目列表',
        menuPath: '/projects/list',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: projectMenu.id,
        menuName: '项目详情',
        menuPath: '/projects/:id',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: projectMenu.id,
        menuName: '项目统计',
        menuPath: '/projects/statistics',
        menuOrder: 3,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: projectMenu.id,
        menuName: '创建项目',
        menuPath: '/projects/create',
        menuOrder: 4,
        isVisible: true,
        requiredRole: 'PROJECT_MANAGER,ADMIN',
      }
    }),
    // 合同管理子菜单
    prisma.menu.create({
      data: {
        parentId: contractMenu.id,
        menuName: '合同列表',
        menuPath: '/contracts/list',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: contractMenu.id,
        menuName: '创建合同',
        menuPath: '/contracts/create',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'PROJECT_MANAGER,ADMIN',
      }
    }),
    // 发票管理子菜单
    prisma.menu.create({
      data: {
        parentId: invoiceMenu.id,
        menuName: '发票列表',
        menuPath: '/invoices/list',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: invoiceMenu.id,
        menuName: '开票申请',
        menuPath: '/invoices/create',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'PROJECT_MANAGER,ADMIN',
      }
    }),
    // 收付款管理子菜单
    prisma.menu.create({
      data: {
        parentId: paymentMenu.id,
        menuName: '收付款列表',
        menuPath: '/payments/list',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: paymentMenu.id,
        menuName: '收款记录',
        menuPath: '/payments/receipts',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: paymentMenu.id,
        menuName: '付款记录',
        menuPath: '/payments/payments',
        menuOrder: 3,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    // 采购管理子菜单
    prisma.menu.create({
      data: {
        parentId: purchaseMenu.id,
        menuName: '预计采购项',
        menuPath: '/purchase/estimated',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: purchaseMenu.id,
        menuName: '实际采购项',
        menuPath: '/purchase/actual',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    // 历史采购子菜单
    prisma.menu.create({
      data: {
        parentId: historyMenu.id,
        menuName: '历史价格查询',
        menuPath: '/history/prices',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: historyMenu.id,
        menuName: '采购趋势分析',
        menuPath: '/history/trends',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'all',
      }
    }),
    // 系统管理子菜单
    prisma.menu.create({
      data: {
        parentId: systemMenu.id,
        menuName: '用户管理',
        menuPath: '/system/users',
        menuOrder: 1,
        isVisible: true,
        requiredRole: 'ADMIN',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: systemMenu.id,
        menuName: '菜单管理',
        menuPath: '/system/menus',
        menuOrder: 2,
        isVisible: true,
        requiredRole: 'ADMIN',
      }
    }),
    prisma.menu.create({
      data: {
        parentId: systemMenu.id,
        menuName: '系统日志',
        menuPath: '/system/logs',
        menuOrder: 3,
        isVisible: true,
        requiredRole: 'ADMIN',
      }
    }),
  ])

  const allMenus = [...menus, ...subMenus]
  console.log(`✅ 创建了 ${allMenus.length} 个菜单`)

  // ============================================
  // 4. 创建项目数据（20个）
  // ============================================
  console.log('📊 创建项目数据...')
  const projectNames = [
    '智慧城市基础设施建设',
    '企业数字化转型平台',
    '智能制造工厂改造',
    '新能源汽车充电桩建设',
    '5G基站网络覆盖项目',
    '数据中心升级改造',
    '城市轨道交通建设',
    '智慧医疗系统建设',
    '农业物联网平台',
    '环保监测系统建设',
    '教育信息化平台',
    '物流园区智能化改造',
    '商业综合体建设',
    '水利设施升级改造',
    '公共安全监控系统',
    '智慧旅游平台建设',
    '工业互联网平台',
    '数字政务服务平台',
    '养老服务中心建设',
    '文化场馆智能化改造'
  ]

  const projectDescriptions = [
    '本项目旨在构建智能化、数字化的基础设施，提升城市管理效率和服务水平',
    '通过数字化技术改造传统企业业务流程，实现数据驱动的决策',
    '引入先进制造技术，提升生产效率和产品质量',
    '建设覆盖全城的充电网络，推动新能源汽车产业发展',
    '建设高速、稳定的5G通信网络，满足日益增长的数据需求',
    '提升数据中心性能和安全性，为业务发展提供可靠支撑',
    '建设便捷、高效的城市轨道交通系统',
    '构建智慧医疗生态系统，提升医疗服务质量和效率',
    '通过物联网技术实现农业生产智能化',
    '建设全方位的环境监测系统，保护生态环境',
    '推进教育信息化，实现教育资源的优化配置',
    '建设智能化的物流园区，提升物流效率',
    '打造现代化的商业综合体，提升城市形象',
    '升级改造水利设施，提高防洪抗旱能力',
    '构建全方位的公共安全监控体系',
    '建设智慧旅游平台，提升旅游服务质量',
    '建设工业互联网平台，促进产业升级',
    '打造数字政务服务平台，提升政府服务效率',
    '建设智慧养老服务中心，提升养老服务水平',
    '对文化场馆进行智能化改造，提升服务体验'
  ]

  const managers = users.filter((u: any) => u.role === UserRole.PROJECT_MANAGER)
  
  const projects = await Promise.all(
    Array.from({ length: 20 }, async (_, i) => {
      const creator = users[i % users.length]
      const manager = managers[i % managers.length]
      const month = Math.floor(i / 2) + 1
      const statusOptions = [ProjectStatus.PENDING, ProjectStatus.APPROVED, ProjectStatus.IN_PROGRESS, ProjectStatus.COMPLETED]
      const status = statusOptions[i % 4]
      
      const budget = randomAmount(500000, 50000000)
      const estimatedDuration = Math.floor(randomAmount(30, 365))
      const estimatedCost = budget * randomAmount(0.7, 0.95)
      const actualCost = status === ProjectStatus.COMPLETED ? estimatedCost * randomAmount(0.9, 1.2) : 0
      
      const createdAt = randomDate(
        new Date(2024, 0, 1),
        new Date(2025, 11, 31)
      )
      
      let approvedAt: Date | null = null
      let startedAt: Date | null = null
      let completedAt: Date | null = null
      let actualDuration: number | null = null
      let durationDifference: number | null = null
      
      if (status !== ProjectStatus.PENDING) {
        approvedAt = new Date(createdAt.getTime() + randomAmount(1, 7) * 24 * 60 * 60 * 1000)
      }
      if (status === ProjectStatus.IN_PROGRESS || status === ProjectStatus.COMPLETED) {
        startedAt = new Date(approvedAt!.getTime() + randomAmount(1, 30) * 24 * 60 * 60 * 1000)
      }
      if (status === ProjectStatus.COMPLETED) {
        completedAt = new Date(startedAt!.getTime() + randomAmount(30, 365) * 24 * 60 * 60 * 1000)
        actualDuration = Math.floor((completedAt.getTime() - startedAt!.getTime()) / (1000 * 60 * 60 * 24))
        durationDifference = actualDuration - estimatedDuration
      }

      return prisma.project.create({
        data: {
          projectNumber: generateProjectNumber(month, i + 1),
          name: projectNames[i],
          description: projectDescriptions[i],
          creatorId: creator.id,
          managerName: manager.realName,
          managerId: manager.id,
          status,
          budget,
          estimatedDuration,
          estimatedCost,
          actualCost,
          createdAt,
          approvedAt,
          startedAt,
          completedAt,
          actualDuration,
          durationDifference,
          isEstimatedLocked: status !== ProjectStatus.PENDING,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${projects.length} 个项目`)

  // ============================================
  // 5. 创建项目状态日志数据（40条）
  // ============================================
  console.log('📝 创建项目状态日志数据...')
  const projectStatusLogs = await Promise.all(
    projects.slice(0, 10).flatMap((project: any, i: number) => {
      const logs = []
      const changer = users[i % users.length]
      
      // 每个项目创建2-4条状态变更记录
      const numLogs = 2 + (i % 3)
      let currentDate = new Date(project.createdAt)
      const statuses = [ProjectStatus.PENDING, ProjectStatus.APPROVED, ProjectStatus.IN_PROGRESS, ProjectStatus.COMPLETED]
      
      for (let j = 0; j < numLogs; j++) {
        if (j < statuses.length) {
          const oldStatus = j > 0 ? statuses[j - 1] : null
          const newStatus = statuses[j]
          currentDate = new Date(currentDate.getTime() + randomAmount(5, 30) * 24 * 60 * 60 * 1000)
          
          logs.push(
            prisma.projectStatusLog.create({
              data: {
                projectId: project.id,
                oldStatus: oldStatus as ProjectStatus | null,
                newStatus,
                changedBy: changer.id,
                changedAt: currentDate,
                remarks: `项目状态从 ${oldStatus || '无'} 变更为 ${newStatus}`,
              }
            })
          )
        }
      }
      
      return logs
    })
  )

  console.log(`✅ 创建了 ${projectStatusLogs.length} 条项目状态日志`)

  // ============================================
  // 6. 创建合同数据（30个）
  // ============================================
  console.log('📄 创建合同数据...')
  const contractCounterparties = [
    '科技有限公司', '建筑工程有限公司', '智能装备股份有限公司',
    '信息技术服务有限公司', '新能源科技有限公司', '工程建设集团',
    '数据科技有限公司', '通信技术股份有限公司', '智能制造技术有限公司',
    '物流供应链管理公司', '环保科技有限公司', '医疗设备制造有限公司',
    '教育科技集团', '金融科技有限公司', '文化传媒股份有限公司',
    '农业科技发展有限公司', '房地产投资有限公司', '旅游发展有限公司',
    '健康产业集团', '食品加工有限公司'
  ]

  const contracts = await Promise.all(
    Array.from({ length: 30 }, async (_, i) => {
      const project = projects[i % projects.length]
      const creator = users[i % users.length]
      const type: ContractType = i % 2 === 0 ? ContractType.PURCHASE : ContractType.SALE
      const month = Math.floor(i / 2) + 1
      
      const amount = randomAmount(100000, 5000000)
      const statusOptions = [ContractStatus.DRAFT, ContractStatus.ACTIVE, ContractStatus.COMPLETED, ContractStatus.TERMINATED]
      const status = statusOptions[i % 4]
      
      const signedAt = randomDate(
        new Date(project.createdAt),
        new Date(2025, 11, 31)
      )
      
      const effectiveDate = new Date(signedAt.getTime() + randomAmount(1, 30) * 24 * 60 * 60 * 1000)
      const expiryDate = new Date(effectiveDate.getTime() + randomAmount(180, 730) * 24 * 60 * 60 * 1000)

      return prisma.contract.create({
        data: {
          contractNumber: generateContractNumber(month, i + 1),
          projectId: project.id,
          type,
          amount,
          counterparty: `${['北京', '上海', '广州', '深圳', '杭州'][i % 5]}${contractCounterparties[i % contractCounterparties.length]}`,
          signedAt,
          effectiveDate,
          expiryDate,
          status,
          createdBy: creator.id,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${contracts.length} 个合同`)

  // ============================================
  // 7. 创建发票数据（40个）
  // ============================================
  console.log('🧾 创建发票数据...')
  const invoices = await Promise.all(
    Array.from({ length: 40 }, async (_, i) => {
      const contract = contracts[i % contracts.length]
      const creator = users[i % users.length]
      
      const amount = randomAmount(10000, contract.amount.toNumber() / 3)
      const taxRate = 0.13
      const taxAmount = amount * taxRate
      const totalAmount = amount + taxAmount
      
      const issuedAt = randomDate(
        new Date(contract.signedAt),
        contract.effectiveDate || new Date(2025, 11, 31)
      )

      return prisma.invoice.create({
        data: {
          contractId: contract.id,
          invoiceNumber: generateInvoiceNumber(i + 1),
          counterparty: contract.counterparty,
          amount,
          taxRate,
          taxAmount,
          totalAmount,
          issuedAt,
          createdBy: creator.id,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${invoices.length} 个发票`)

  // ============================================
  // 8. 创建收付款记录数据（50个）
  // ============================================
  console.log('💰 创建收付款记录数据...')
  const paymentRecords = await Promise.all(
    Array.from({ length: 50 }, async (_, i) => {
      const contract = contracts[i % contracts.length]
      const invoice = invoices[i % invoices.length]
      const creator = users[i % users.length]
      const verifier = users[(i + 1) % users.length]
      const type: PaymentType = i % 2 === 0 ? PaymentType.RECEIPT : PaymentType.PAYMENT
      const month = Math.floor(i / 2) + 1
      
      const amount = randomAmount(5000, 500000)
      const paymentDate = randomDate(
        new Date(contract.signedAt),
        new Date(2025, 11, 31)
      )
      
      const statusOptions = [PaymentStatus.PENDING, PaymentStatus.VERIFIED, PaymentStatus.CANCELLED]
      const status = statusOptions[i % 3]
      
      let verifiedBy: string | null = null
      let verifiedAt: Date | null = null
      
      if (status === PaymentStatus.VERIFIED) {
        verifiedBy = verifier.id
        verifiedAt = new Date(paymentDate.getTime() + randomAmount(1, 5) * 24 * 60 * 60 * 1000)
      }

      return prisma.paymentRecord.create({
        data: {
          invoiceId: invoice.id,
          contractId: contract.id,
          paymentNumber: generatePaymentNumber(month, i + 1),
          type,
          amount,
          paymentDate,
          counterparty: contract.counterparty,
          remarks: type === PaymentType.RECEIPT ? '收款备注' : '付款备注',
          status,
          verifiedBy,
          verifiedAt,
          createdBy: creator.id,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${paymentRecords.length} 条收付款记录`)

  // ============================================
  // 9. 创建预计采购项数据（60个）
  // ============================================
  console.log('📦 创建预计采购项数据...')
  const goodsNames = [
    '服务器', '存储设备', '网络设备', '监控设备', '传感器',
    '显示屏', '控制器', '电源设备', '空调设备', '消防设备',
    '通信设备', '安全设备', '打印设备', '投影设备', '音响设备',
    '办公设备', '电脑', '笔记本电脑', '平板电脑', '智能手机'
  ]

  const goodsModels = [
    'X1000', 'Pro 2024', 'Enterprise Edition', 'Ultra Plus', 'Standard',
    'Advanced', 'Professional', 'Basic', 'Premium', 'Ultimate'
  ]

  const goodsSpecifications = [
    '高性能配置', '企业级', '工业级', '商用级', '家用级',
    '标准配置', '高级配置', '基础配置', '定制配置', '专用配置'
  ]

  const constructionNames = [
    '基础设施施工', '网络布线工程', '电力系统安装', '空调系统安装',
    '消防系统施工', '安防系统施工', '通信系统施工', '照明系统施工',
    '给排水系统施工', '暖通空调施工', '智能化系统施工', '装饰装修工程',
    '绿化工程施工', '道路工程施工', '桥梁工程施工'
  ]

  const constructionFeatures = [
    '高标准', '高难度', '复杂', '常规', '标准化',
    '定制化', '快速施工', '精细施工', '节能环保', '智能化'
  ]

  const machineryNames = [
    '挖掘机', '起重机', '推土机', '压路机', '装载机',
    '混凝土搅拌机', '打桩机', '塔吊', '电梯', '叉车'
  ]

  const machineryFeatures = [
    '大型', '中型', '小型', '电动', '柴油动力',
    '液压传动', '自动化', '智能化', '高精度', '多功能'
  ]

  const estimatedPurchaseItems = await Promise.all(
    Array.from({ length: 60 }, async (_, i) => {
      const project = projects[i % projects.length]
      const creator = users[i % users.length]
      
      let type: PurchaseItemType
      let name: string
      let model: string | null = null
      let specification: string | null = null
      let constructionFeature: string | null = null
      let machineryFeature: string | null = null
      
      const typeIndex = i % 3
      
      if (typeIndex === 0) {
        type = PurchaseItemType.GOODS
        name = goodsNames[i % goodsNames.length]
        model = goodsModels[i % goodsModels.length]
        specification = goodsSpecifications[i % goodsSpecifications.length]
      } else if (typeIndex === 1) {
        type = PurchaseItemType.CONSTRUCTION
        name = constructionNames[i % constructionNames.length]
        constructionFeature = constructionFeatures[i % constructionFeatures.length]
      } else {
        type = PurchaseItemType.MACHINERY
        name = machineryNames[i % machineryNames.length]
        machineryFeature = machineryFeatures[i % machineryFeatures.length]
      }
      
      const quantity = randomAmount(1, 100)
      const unit = ['台', '套', '个', '件', '米', '平方米', '吨', '项'][i % 8]
      const unitPrice = randomAmount(1000, 100000)
      const totalPrice = quantity * unitPrice

      return prisma.estimatedPurchaseItem.create({
        data: {
          projectId: project.id,
          type,
          name,
          model,
          specification,
          constructionFeature,
          machineryFeature,
          quantity,
          unit,
          unitPrice,
          totalPrice,
          isPriceFromHistory: i % 3 === 0,
          createdBy: creator.id,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${estimatedPurchaseItems.length} 个预计采购项`)

  // ============================================
  // 10. 创建实际采购项数据（80个）
  // ============================================
  console.log('📋 创建实际采购项数据...')
  const sourceTypes: PurchaseSource[] = [PurchaseSource.CONTRACT, PurchaseSource.MANUAL, PurchaseSource.EXCEL_IMPORT]

  const actualPurchaseItems = await Promise.all(
    Array.from({ length: 80 }, async (_, i) => {
      const project = projects[i % projects.length]
      const contract = contracts[i % contracts.length]
      const creator = users[i % users.length]
      const estimatedItem = estimatedPurchaseItems[i % estimatedPurchaseItems.length]
      
      let type: PurchaseItemType
      let name: string
      let model: string | null = null
      let specification: string | null = null
      let constructionFeature: string | null = null
      let machineryFeature: string | null = null
      
      const typeIndex = i % 3
      
      if (typeIndex === 0) {
        type = PurchaseItemType.GOODS
        name = goodsNames[i % goodsNames.length]
        model = goodsModels[i % goodsModels.length]
        specification = goodsSpecifications[i % goodsSpecifications.length]
      } else if (typeIndex === 1) {
        type = PurchaseItemType.CONSTRUCTION
        name = constructionNames[i % constructionNames.length]
        constructionFeature = constructionFeatures[i % constructionFeatures.length]
      } else {
        type = PurchaseItemType.MACHINERY
        name = machineryNames[i % machineryNames.length]
        machineryFeature = machineryFeatures[i % machineryFeatures.length]
      }
      
      const sourceType = sourceTypes[i % 3]
      const quantity = randomAmount(1, 100)
      const unit = ['台', '套', '个', '件', '米', '平方米', '吨', '项'][i % 8]
      const unitPrice = randomAmount(1000, 100000) * randomAmount(0.9, 1.1)
      const totalPrice = quantity * unitPrice
      const purchaseDate = randomDate(
        new Date(project.createdAt),
        new Date(2025, 11, 31)
      )

      return prisma.actualPurchaseItem.create({
        data: {
          projectId: project.id,
          contractId: contract.id,
          type,
          sourceType,
          name,
          model,
          specification,
          constructionFeature,
          machineryFeature,
          quantity,
          unit,
          unitPrice,
          totalPrice,
          purchaseDate,
          estimatedItemId: estimatedItem.id,
          createdBy: creator.id,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${actualPurchaseItems.length} 个实际采购项`)

  // ============================================
  // 11. 创建历史采购项数据（30个）
  // ============================================
  console.log('📊 创建历史采购项数据...')
  const historicalPurchaseItems = await Promise.all(
    Array.from({ length: 30 }, async (_, i) => {
      let type: PurchaseItemType
      let name: string
      let model: string | null = null
      let specification: string | null = null
      let constructionFeature: string | null = null
      let machineryFeature: string | null = null
      
      const typeIndex = i % 3
      
      if (typeIndex === 0) {
        type = PurchaseItemType.GOODS
        name = goodsNames[i % goodsNames.length]
        model = goodsModels[i % goodsModels.length]
        specification = goodsSpecifications[i % goodsSpecifications.length]
      } else if (typeIndex === 1) {
        type = PurchaseItemType.CONSTRUCTION
        name = constructionNames[i % constructionNames.length]
        constructionFeature = constructionFeatures[i % constructionFeatures.length]
      } else {
        type = PurchaseItemType.MACHINERY
        name = machineryNames[i % machineryNames.length]
        machineryFeature = machineryFeatures[i % machineryFeatures.length]
      }
      
      const unit = ['台', '套', '个', '件', '米', '平方米', '吨', '项'][i % 8]
      const avgPrice = randomAmount(1000, 100000)
      const minPrice = avgPrice * randomAmount(0.8, 0.95)
      const maxPrice = avgPrice * randomAmount(1.05, 1.2)
      const priceStdDev = (maxPrice - minPrice) / 4
      const totalQuantity = randomAmount(10, 500)
      const occurrenceCount = Math.floor(randomAmount(5, 50))
      
      const firstPurchaseDate = randomDate(
        new Date(2023, 0, 1),
        new Date(2024, 11, 31)
      )
      const latestPurchaseDate = randomDate(
        new Date(2024, 0, 1),
        new Date(2025, 11, 31)
      )

      const uniqueKey = `${type}_${name}_${model || specification || constructionFeature || machineryFeature || ''}_${unit}`.toLowerCase().replace(/\s+/g, '_')

      return prisma.historicalPurchaseItem.create({
        data: {
          type,
          name,
          model,
          specification,
          constructionFeature,
          machineryFeature,
          unit,
          avgPrice,
          minPrice,
          maxPrice,
          priceStdDev,
          totalQuantity,
          occurrenceCount,
          firstPurchaseDate,
          latestPurchaseDate,
          uniqueKey,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${historicalPurchaseItems.length} 个历史采购项`)

  // ============================================
  // 12. 创建历史采购明细数据（50个）
  // ============================================
  console.log('📝 创建历史采购明细数据...')
  const historicalPurchaseRecords = await Promise.all(
    Array.from({ length: 50 }, async (_, i) => {
      const historyItem = historicalPurchaseItems[i % historicalPurchaseItems.length]
      const purchaseItem = actualPurchaseItems[i % actualPurchaseItems.length]
      
      const unitPrice = randomAmount(
        historyItem.minPrice?.toNumber() || historyItem.avgPrice.toNumber() * 0.9,
        historyItem.maxPrice?.toNumber() || historyItem.avgPrice.toNumber() * 1.1
      )
      
      const purchaseDate = randomDate(
        new Date(historyItem.firstPurchaseDate || new Date(2023, 0, 1)),
        historyItem.latestPurchaseDate || new Date(2025, 11, 31)
      )

      return prisma.historicalPurchaseRecord.create({
        data: {
          historyItemId: historyItem.id,
          purchaseItemId: purchaseItem.id,
          unitPrice,
          purchaseDate,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${historicalPurchaseRecords.length} 条历史采购明细`)

  // ============================================
  // 13. 创建文件附件数据（40个）
  // ============================================
  console.log('📎 创建文件附件数据...')
  const fileNames = [
    '合同扫描件.pdf', '发票扫描件.pdf', '收付款凭证.pdf', '项目计划.docx',
    '技术方案.pptx', '设计图纸.pdf', '验收报告.pdf', '施工照片.jpg',
    '设备清单.xlsx', '预算明细.xlsx', '采购清单.xlsx', '会议纪要.docx',
    '进度报告.pptx', '质量检查表.xlsx', '安全检查记录.pdf', '工程量清单.xlsx',
    '变更签证单.pdf', '结算报告.pdf', '竣工图纸.pdf', '验收证书.pdf',
    '材料检测报告.pdf', '设备说明书.pdf', '操作手册.pdf', '维护手册.pdf',
    '培训资料.pptx', '用户手册.pdf', '技术规格书.pdf', '报价单.xlsx',
    '询价单.pdf', '比价表.xlsx', '采购合同.pdf', '补充协议.pdf',
    '项目总结.docx', '经验总结.pptx', '问题清单.xlsx', '改进计划.pdf',
    '验收意见.pdf', '整改报告.pdf', '复检报告.pdf', '最终验收报告.pdf'
  ]

  const mimeTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/jpeg', 'image/png']
  const attachmentTypes = [AttachmentType.CONTRACT, AttachmentType.INVOICE, AttachmentType.PAYMENT, AttachmentType.OTHER]

  const fileAttachments = await Promise.all(
    Array.from({ length: 40 }, async (_, i) => {
      const uploader = users[i % users.length]
      const entityType = attachmentTypes[i % attachmentTypes.length]
      
      let entityId: string
      if (entityType === AttachmentType.CONTRACT) {
        entityId = contracts[i % contracts.length].id
      } else if (entityType === AttachmentType.INVOICE) {
        entityId = invoices[i % invoices.length].id
      } else if (entityType === AttachmentType.PAYMENT) {
        entityId = paymentRecords[i % paymentRecords.length].id
      } else {
        entityId = projects[i % projects.length].id
      }
      
      const fileSize = Math.floor(randomAmount(10240, 10485760)) // 10KB - 10MB
      const uploadedAt = randomDate(
        new Date(2024, 0, 1),
        new Date(2025, 11, 31)
      )

      return prisma.fileAttachment.create({
        data: {
          fileName: fileNames[i],
          filePath: `/uploads/${fileNames[i]}`,
          fileSize,
          mimeType: mimeTypes[i % mimeTypes.length],
          entityType,
          entityId,
          uploadedBy: uploader.id,
          uploadedAt,
          isActive: i % 10 !== 0, // 90%活跃
        }
      })
    })
  )

  console.log(`✅ 创建了 ${fileAttachments.length} 个文件附件`)

  // ============================================
  // 14. 创建Excel导入记录数据（25个）
  // ============================================
  console.log('📥 创建Excel导入记录数据...')
  const importTypes: ExcelImportType[] = [ExcelImportType.ESTIMATED_ITEMS, ExcelImportType.ACTUAL_ITEMS, ExcelImportType.CONTRACTS]
  const importStatuses: ImportStatus[] = [ImportStatus.SUCCESS, ImportStatus.PARTIAL_SUCCESS, ImportStatus.FAILED]

  const excelImportLogs = await Promise.all(
    Array.from({ length: 25 }, async (_, i) => {
      const importer = users[i % users.length]
      const project = projects[i % projects.length]
      const importType = importTypes[i % importTypes.length]
      const status = importStatuses[i % importStatuses.length]
      
      const totalRows = Math.floor(randomAmount(10, 500))
      let successRows: number
      let failedRows: number
      
      if (status === ImportStatus.SUCCESS) {
        successRows = totalRows
        failedRows = 0
      } else if (status === ImportStatus.PARTIAL_SUCCESS) {
        successRows = Math.floor(totalRows * randomAmount(0.7, 0.95))
        failedRows = totalRows - successRows
      } else {
        successRows = 0
        failedRows = totalRows
      }
      
      const importedAt = randomDate(
        new Date(project.createdAt),
        new Date(2025, 11, 31)
      )

      let errorDetails: any = null
      if (status !== ImportStatus.SUCCESS) {
        errorDetails = {
          errors: Array.from({ length: Math.min(failedRows, 5) }, (_, j) => ({
            row: Math.floor(randomAmount(1, totalRows)),
            message: '数据格式错误' + (j + 1),
          }))
        }
      }

      return prisma.excelImportLog.create({
        data: {
          importType,
          projectId: project.id,
          fileName: `import_${importType.toLowerCase()}_${i + 1}.xlsx`,
          filePath: `/imports/import_${importType.toLowerCase()}_${i + 1}.xlsx`,
          totalRows,
          successRows,
          failedRows,
          errorDetails,
          importedBy: importer.id,
          importedAt,
          status,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${excelImportLogs.length} 条Excel导入记录`)

  // ============================================
  // 15. 创建系统日志数据（60个）
  // ============================================
  console.log('📋 创建系统日志数据...')
  const actions = [
    'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'VIEW', 'EXPORT', 'IMPORT',
    'APPROVE', 'REJECT', 'VERIFY', 'UPLOAD', 'DOWNLOAD', 'SEARCH', 'FILTER'
  ]
  const logEntityTypes = [
    'User', 'Project', 'Contract', 'Invoice', 'Payment', 'PurchaseItem',
    'File', 'Menu', 'Session', 'Log'
  ]

  const systemLogs = await Promise.all(
    Array.from({ length: 60 }, async (_, i) => {
      const user = users[i % users.length]
      const action = actions[i % actions.length]
      const entityType = logEntityTypes[i % logEntityTypes.length]
      
      let entityId: string
      if (entityType === 'Project') {
        entityId = projects[i % projects.length].id
      } else if (entityType === 'Contract') {
        entityId = contracts[i % contracts.length].id
      } else if (entityType === 'Invoice') {
        entityId = invoices[i % invoices.length].id
      } else if (entityType === 'Payment') {
        entityId = paymentRecords[i % paymentRecords.length].id
      } else if (entityType === 'User') {
        entityId = users[i % users.length].id
      } else if (entityType === 'PurchaseItem') {
        entityId = actualPurchaseItems[i % actualPurchaseItems.length].id
      } else if (entityType === 'File') {
        entityId = fileAttachments[i % fileAttachments.length].id
      } else {
        entityId = 'unknown'
      }
      
      const createdAt = randomDate(
        new Date(2024, 0, 1),
        new Date(2025, 11, 31)
      )
      
      const ipAddress = `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`
      
      const details = {
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        timestamp: createdAt.toISOString(),
        additionalInfo: `操作详情 ${i + 1}`,
      }

      return prisma.systemLog.create({
        data: {
          userId: user.id,
          action,
          entityType,
          entityId,
          details,
          ipAddress,
          createdAt,
        }
      })
    })
  )

  console.log(`✅ 创建了 ${systemLogs.length} 条系统日志`)

  // ============================================
  // 数据汇总
  // ============================================
  console.log('\n📊 数据生成汇总:')
  console.log(`  - 用户: ${users.length} 条`)
  console.log(`  - 会话: ${sessions.length} 条`)
  console.log(`  - 菜单: ${allMenus.length} 条`)
  console.log(`  - 项目: ${projects.length} 个`)
  console.log(`  - 项目状态日志: ${projectStatusLogs.length} 条`)
  console.log(`  - 合同: ${contracts.length} 个`)
  console.log(`  - 发票: ${invoices.length} 个`)
  console.log(`  - 收付款记录: ${paymentRecords.length} 条`)
  console.log(`  - 预计采购项: ${estimatedPurchaseItems.length} 个`)
  console.log(`  - 实际采购项: ${actualPurchaseItems.length} 个`)
  console.log(`  - 历史采购项: ${historicalPurchaseItems.length} 个`)
  console.log(`  - 历史采购明细: ${historicalPurchaseRecords.length} 条`)
  console.log(`  - 文件附件: ${fileAttachments.length} 个`)
  console.log(`  - Excel导入记录: ${excelImportLogs.length} 条`)
  console.log(`  - 系统日志: ${systemLogs.length} 条`)
  console.log(`\n✨ 初始化数据生成完成！`)
}

main()
  .catch(e => {
    console.error('❌ 生成初始化数据时出错:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
