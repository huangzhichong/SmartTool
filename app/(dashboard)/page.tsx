'use client'

import { useEffect, useState } from 'react'
import StatCard from '@/components/dashboard/StatCard'
import BudgetComparisonChart from '@/components/dashboard/BudgetComparisonChart'
import ProjectStatusChart from '@/components/dashboard/ProjectStatusChart'
import RecentProjects from '@/components/dashboard/RecentProjects'
import { formatAmountWithSymbol } from '@/lib/utils'

interface StatisticsData {
  projects: {
    total: number
    pending: number
    approved: number
    inProgress: number
    completed: number
  }
  contracts: {
    total: number
    purchaseAmount: number
    saleAmount: number
  }
  invoices: {
    count: number
    amount: number
    totalAmount: number
  }
  payments: {
    receiptTotal: number
    paymentTotal: number
    netBalance: number
  }
}

interface ProjectsOverviewData {
  budgetComparison: Array<{
    name: string
    budget: number
    actualCost: number
  }>
  statusDistribution: Array<{
    name: string
    value: number
    color: string
  }>
}

interface RecentProjectsData {
  projects: Array<{
    id: string
    projectNumber: string
    name: string
    managerName: string
    status: string
    budget: number
    actualCost: number
    createdAt: Date
  }>
}

export default function DashboardPage() {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null)
  const [projectsOverview, setProjectsOverview] = useState<ProjectsOverviewData | null>(null)
  const [recentProjects, setRecentProjects] = useState<RecentProjectsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true)
        setError(null)

        // 并行获取所有数据
        const [statsRes, overviewRes, recentRes] = await Promise.all([
          fetch('/api/dashboard/statistics'),
          fetch('/api/dashboard/projects-overview'),
          fetch('/api/dashboard/recent-projects'),
        ])

        if (!statsRes.ok || !overviewRes.ok || !recentRes.ok) {
          throw new Error('获取数据失败')
        }

        const [stats, overview, recent] = await Promise.all([
          statsRes.json(),
          overviewRes.json(),
          recentRes.json(),
        ])

        setStatistics(stats)
        setProjectsOverview(overview)
        setRecentProjects(recent)
      } catch (err) {
        console.error('获取数据失败:', err)
        setError('加载数据失败，请稍后重试')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="text-gray-600 dark:text-gray-400">加载中...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-800 dark:bg-red-900/20">
          <p className="text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            重试
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          首页概览
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          查看项目、合同、发票和收付款的统计数据
        </p>
      </div>

      {/* 统计卡片 */}
      {statistics && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="项目总数"
            value={statistics.projects.total}
            icon="📊"
            description={`未审批: ${statistics.projects.pending} | 立项通过: ${statistics.projects.approved}`}
          />
          <StatCard
            title="合同总额"
            value={formatAmountWithSymbol(statistics.contracts.total)}
            icon="📄"
            description={`采购: ${formatAmountWithSymbol(statistics.contracts.purchaseAmount)} | 销售: ${formatAmountWithSymbol(statistics.contracts.saleAmount)}`}
          />
          <StatCard
            title="发票总金额"
            value={formatAmountWithSymbol(statistics.invoices.totalAmount)}
            icon="🧾"
            description={`共 ${statistics.invoices.count} 张发票`}
          />
          <StatCard
            title="净收支"
            value={formatAmountWithSymbol(statistics.payments.netBalance)}
            icon="💰"
            description={`收入: ${formatAmountWithSymbol(statistics.payments.receiptTotal)} | 支出: ${formatAmountWithSymbol(statistics.payments.paymentTotal)}`}
            trend={
              statistics.payments.netBalance >= 0
                ? { value: 5, isPositive: true }
                : { value: 5, isPositive: false }
            }
          />
        </div>
      )}

      {/* 图表区域 */}
      {projectsOverview && (
        <div className="grid gap-6 lg:grid-cols-2">
          <BudgetComparisonChart data={projectsOverview.budgetComparison} />
          <ProjectStatusChart data={projectsOverview.statusDistribution} />
        </div>
      )}

      {/* 最近项目列表 */}
      {recentProjects && <RecentProjects projects={recentProjects.projects} />}
    </div>
  )
}
