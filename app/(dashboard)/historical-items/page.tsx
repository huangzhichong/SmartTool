'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { formatAmountWithSymbol } from '@/lib/utils'

interface HistoricalItem {
  id: string
  type: string
  name: string
  model: string | null
  specification: string | null
  constructionFeature: string | null
  machineryFeature: string | null
  unit: string
  avgPrice: number
  minPrice: number | null
  maxPrice: number | null
  priceStdDev: number | null
  totalQuantity: number
  occurrenceCount: number
  firstPurchaseDate: Date | null
  latestPurchaseDate: Date | null
}

export default function HistoricalItemsPage() {
  const [items, setItems] = useState<HistoricalItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchHistoricalItems()
  }, [typeFilter, searchTerm, currentPage])

  async function fetchHistoricalItems() {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      })

      if (typeFilter !== 'all') {
        params.append('type', typeFilter)
      }

      if (searchTerm) {
        params.append('search', searchTerm)
      }

      const response = await fetch(`/api/historical-items?${params}`)
      if (!response.ok) {
        throw new Error('获取历史采购项列表失败')
      }

      const data = await response.json()
      setItems(data.items)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取历史采购项列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function getTypeName(type: string) {
    switch (type) {
      case 'GOODS':
        return '货物'
      case 'CONSTRUCTION':
        return '施工'
      case 'MACHINERY':
        return '机械'
      default:
        return type
    }
  }

  function getTypeBadgeVariant(type: string): 'success' | 'warning' | 'info' | 'default' {
    switch (type) {
      case 'GOODS':
        return 'success'
      case 'CONSTRUCTION':
        return 'warning'
      case 'MACHINERY':
        return 'info'
      default:
        return 'default'
    }
  }

  function getFeatureDisplay(item: HistoricalItem) {
    if (item.type === 'GOODS') {
      return item.model || item.specification || '-'
    } else if (item.type === 'CONSTRUCTION') {
      return item.constructionFeature || '-'
    } else if (item.type === 'MACHINERY') {
      return item.machineryFeature || '-'
    }
    return '-'
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          历史采购记录
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-400">
          查看所有历史采购项及价格统计
        </p>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* 类型筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                采购项类型
              </label>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">全部</option>
                <option value="GOODS">货物</option>
                <option value="CONSTRUCTION">施工</option>
                <option value="MACHINERY">机械</option>
              </select>
            </div>

            {/* 搜索框 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                搜索采购项
              </label>
              <input
                type="text"
                placeholder="采购项名称..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 历史采购项列表 */}
      <Card>
        <CardHeader>
          <CardTitle>历史采购项列表</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
                <p className="text-gray-600 dark:text-gray-400">加载中...</p>
              </div>
            </div>
          ) : error ? (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center">
                <p className="mb-4 text-red-600 dark:text-red-400">{error}</p>
                <button
                  onClick={fetchHistoricalItems}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无历史采购记录
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>采购项名称</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>特征/型号</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>平均单价</TableHead>
                      <TableHead>最低单价</TableHead>
                      <TableHead>最高单价</TableHead>
                      <TableHead>出现次数</TableHead>
                      <TableHead>最近采购时间</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-gray-900 dark:text-white">
                          {item.name}
                        </TableCell>
                        <TableCell>
                          <Badge variant={getTypeBadgeVariant(item.type)}>
                            {getTypeName(item.type)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                          {getFeatureDisplay(item)}
                        </TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell className="font-semibold text-blue-600 dark:text-blue-400">
                          {formatAmountWithSymbol(item.avgPrice)}
                        </TableCell>
                        <TableCell className="font-semibold text-green-600 dark:text-green-400">
                          {item.minPrice ? formatAmountWithSymbol(item.minPrice) : '-'}
                        </TableCell>
                        <TableCell className="font-semibold text-red-600 dark:text-red-400">
                          {item.maxPrice ? formatAmountWithSymbol(item.maxPrice) : '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium dark:bg-gray-700 dark:text-white">
                            {item.occurrenceCount}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-gray-600 dark:text-gray-400">
                          {item.latestPurchaseDate
                            ? new Date(item.latestPurchaseDate).toLocaleDateString('zh-CN')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => {
                              window.location.href = `/historical-items/${item.id}`
                            }}
                            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                          >
                            查看详情
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    第 {currentPage} 页，共 {totalPages} 页
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      上一页
                    </button>
                    <button
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      下一页
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
