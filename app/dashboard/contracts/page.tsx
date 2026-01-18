'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Contract {
  id: string
  contractNumber: string
  projectId: string
  projectName: string
  projectNumber: string
  type: string
  amount: number
  counterparty: string
  signedAt: string | null
  effectiveDate: string | null
  expiryDate: string | null
  status: string
  creatorId: string
  creatorName: string
  invoicesCount: number
  paymentsCount: number
  itemsCount: number
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function ContractsPage() {
  const router = useRouter()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [contracts, setContracts] = useState<Contract[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn')
    if (isLoggedIn !== 'true') {
      router.push('/')
    } else {
      setIsAuthChecked(true)
    }
  }, [router])

  useEffect(() => {
    if (!isAuthChecked) return

    const fetchContracts = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/contracts')
        if (!res.ok) {
          throw new Error('获取合同列表失败')
        }
        const data = await res.json()
        setContracts(data.contracts || [])
        setPagination(data.pagination || null)
      } catch (e: any) {
        setError(e.message || '获取合同列表失败')
      } finally {
        setLoading(false)
      }
    }

    fetchContracts()
  }, [isAuthChecked])

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <div className="text-white text-xl">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">合同管理</h1>
            <p className="mt-2 text-gray-300">查看和管理系统中的合同</p>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors"
          >
            返回首页
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-white border-t-transparent" />
          </div>
        ) : contracts.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            暂无合同数据
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    合同编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    合同类型
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    合同金额
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    对手方
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    签订日期
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    生效日期
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    到期日期
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    状态
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    发票数
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    收付款数
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    实际采购项数
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    创建人
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {contracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.contractNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.projectNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.projectName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.type}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(contract.amount || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.counterparty}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.signedAt
                        ? new Date(contract.signedAt).toLocaleDateString('zh-CN')
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.effectiveDate
                        ? new Date(contract.effectiveDate).toLocaleDateString('zh-CN')
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.expiryDate
                        ? new Date(contract.expiryDate).toLocaleDateString('zh-CN')
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.status}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {contract.invoicesCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {contract.paymentsCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {contract.itemsCount}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {contract.creatorName}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pagination && (
              <div className="flex items-center justify-between border-t border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-300">
                <div>
                  共 {pagination.total} 条记录，第 {pagination.page} / {pagination.totalPages} 页
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

