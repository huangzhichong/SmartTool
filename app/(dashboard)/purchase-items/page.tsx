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

interface PurchaseItem {
  id: string
  itemType: string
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
  purchaseDate?: Date | null
  projectId: string
  project: {
    projectNumber: string
    name: string
    status: string
  }
  contract?: {
    contractNumber: string
    type: string
  } | null
  estimatedItemName?: string | null
  isPriceFromHistory?: boolean
  createdAt: Date
}

export default function PurchaseItemsPage() {
  const [items, setItems] = useState<PurchaseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState('all')
  const [itemTypeFilter, setItemTypeFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchItems()
  }, [typeFilter, itemTypeFilter, searchTerm, currentPage])

  async function fetchItems() {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
      })

      if (typeFilter !== 'all') {
        params.append('type', typeFilter)
      }

      if (itemTypeFilter !== 'all') {
        params.append('itemType', itemTypeFilter)
      }

      if (searchTerm) {
        params.append('search', searchTerm)
      }

      const response = await fetch(`/api/purchase-items?${params}`)
      if (!response.ok) {
        throw new Error('获取采购项列表失败')
      }

      const data = await response.json()
      setItems(data.items)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取采购项列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function getTypeLabel(type: string) {
    const typeMap: Record<string, string> = {
      GOODS: '货物',
      CONSTRUCTION: '施工',
      MACHINERY: '机械',
    }
    return typeMap[type] || type
  }

  function getTypeVariant(type: string): 'default' | 'success' | 'info' | 'warning' {
    const variantMap: Record<string, 'default' | 'success' | 'info' | 'warning'> = {
      GOODS: 'default',
      CONSTRUCTION: 'success',
      MACHINERY: 'info',
    }
    return variantMap[type] || 'default'
  }

  function getSourceLabel(sourceType: string) {
    const sourceMap: Record<string, string> = {
      CONTRACT: '合同',
      MANUAL: '手动',
      EXCEL_IMPORT: '导入',
    }
    return sourceMap[sourceType] || sourceType
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            采购项管理
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            管理预计采购项和实际采购项
          </p>
        </div>
        <button
          onClick={() => {
            // TODO: 打开创建采购项对话框
            alert('添加采购项功能开发中...')
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          添加采购项
        </button>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* 采购项类型筛选 */}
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
                <option value="all">全部（预计+实际）</option>
                <option value="estimated">预计采购项</option>
                <option value="actual">实际采购项</option>
              </select>
            </div>

            {/* 物资类型筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                物资类型
              </label>
              <select
                value={itemTypeFilter}
                onChange={(e) => {
                  setItemTypeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">全部类型</option>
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

      {/* 采购项列表 */}
      <Card>
        <CardHeader>
          <CardTitle>采购项列表</CardTitle>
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
                  onClick={fetchItems}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无采购项数据
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>类型</TableHead>
                      <TableHead>物资类型</TableHead>
                      <TableHead>名称</TableHead>
                      <TableHead>规格/特征</TableHead>
                      <TableHead>数量</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>小计</TableHead>
                      <TableHead>所属项目</TableHead>
                      <TableHead>来源</TableHead>
                      <TableHead>创建时间</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <Badge variant={item.itemType === 'estimated' ? 'warning' : 'success'}>
                            {item.itemType === 'estimated' ? '预计' : '实际'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getTypeVariant(item.type)}>
                            {getTypeLabel(item.type)}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell className="max-w-xs">
                          <div className="truncate text-sm text-gray-600 dark:text-gray-400">
                            {item.type === 'GOODS' && item.specification
                              ? `规格: ${item.specification}`
                              : item.type === 'CONSTRUCTION' && item.constructionFeature
                              ? `特征: ${item.constructionFeature}`
                              : item.type === 'MACHINERY' && item.machineryFeature
                              ? `特征: ${item.machineryFeature}`
                              : '-'}
                          </div>
                        </TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{formatAmountWithSymbol(item.unitPrice)}</TableCell>
                        <TableCell>{formatAmountWithSymbol(item.totalPrice)}</TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {item.project.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {item.project.projectNumber}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {item.itemType === 'actual' && item.sourceType ? (
                            <Badge variant="info">
                              {getSourceLabel(item.sourceType)}
                            </Badge>
                          ) : item.itemType === 'estimated' && item.isPriceFromHistory ? (
                            <Badge variant="success">历史价格</Badge>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {item.itemType === 'estimated' ? '-' : '-'}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {new Date(item.createdAt).toLocaleDateString('zh-CN')}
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
                    第 {currentPage} 页，共 {totalPages} 页，共 {items.length} 条记录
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
