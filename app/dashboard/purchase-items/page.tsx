'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface PurchaseItemProject {
  projectNumber: string
  name: string
  status: string
}

interface PurchaseItemContract {
  contractNumber: string
  type: string
}

interface PurchaseItem {
  id: string
  itemType: 'estimated' | 'actual'
  type: string
  sourceType?: string
  name: string
  model?: string | null
  description?: string | null
  specification?: string | null
  constructionFeature?: string | null
  machineryFeature?: string | null
  quantity: number
  unit: string
  unitPrice: number
  totalPrice: number
  purchaseDate?: string | null
  projectId: string
  project: PurchaseItemProject
  contract?: PurchaseItemContract | null
  estimatedItemName?: string | null
  isPriceFromHistory?: boolean
  createdAt: string
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function PurchaseItemsPage() {
  const router = useRouter()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [items, setItems] = useState<PurchaseItem[]>([])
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

    const fetchItems = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/purchase-items?type=all')
        if (!res.ok) {
          throw new Error('获取采购项列表失败')
        }
        const data = await res.json()
        setItems(data.items || [])
        setPagination(data.pagination || null)
      } catch (e: any) {
        setError(e.message || '获取采购项列表失败')
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [isAuthChecked])

  if (!isAuthChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <div className="text-white text-xl">加载中...</div>
      </div>
    )
  }

  const formatCurrency = (value: number | null | undefined) =>
    Number(value || 0).toLocaleString('zh-CN', {
      style: 'currency',
      currency: 'CNY',
      maximumFractionDigits: 2,
    })

  const getItemTypeLabel = (item: PurchaseItem) => {
    if (item.itemType === 'estimated') {
      return '预计采购'
    }
    return '实际采购'
  }

  const getPurchaseTypeLabel = (type: string) => {
    if (type === 'GOODS') return '货物'
    if (type === 'CONSTRUCTION') return '施工'
    if (type === 'MACHINERY') return '机械'
    return type
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">采购项管理</h1>
            <p className="mt-2 text-gray-300">查看系统中的预计采购项和实际采购项</p>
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
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            暂无采购项数据
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    采购类别
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    规格型号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目名称
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    数量
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    单位
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    单价
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    总价
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    来源
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    采购日期
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {getItemTypeLabel(item)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {getPurchaseTypeLabel(item.type)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.model || item.specification || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.project.projectNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.project.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(item.quantity || 0).toLocaleString('zh-CN')}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.unit}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {formatCurrency(item.unitPrice)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {formatCurrency(item.totalPrice)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.itemType === 'estimated'
                        ? item.isPriceFromHistory
                          ? '历史价格'
                          : '手工录入'
                        : item.sourceType === 'CONTRACT'
                        ? '来源于合同'
                        : item.sourceType === 'EXCEL_IMPORT'
                        ? 'Excel导入'
                        : '手工录入'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {item.purchaseDate
                        ? new Date(item.purchaseDate).toLocaleDateString('zh-CN')
                        : '-'}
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

