'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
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

interface HistoricalRecord {
  id: string
  unitPrice: number
  purchaseDate: Date
  projectNumber: string | null
  projectName: string | null
  contractNumber: string | null
  contractType: string | null
}

interface HistoricalItemData {
  item: {
    id: string
    type: string
    name: string
    model: string | null
    specification: string | null
    constructionFeature: string | null
    machineryFeature: string | null
    description: string | null
    unit: string
    avgPrice: number
    minPrice: number | null
    maxPrice: number | null
    priceStdDev: number | null
    totalQuantity: number
    occurrenceCount: number
    firstPurchaseDate: Date | null
    latestPurchaseDate: Date | null
    uniqueKey: string
    createdAt: Date
    updatedAt: Date
  }
  records: HistoricalRecord[]
  statistics: {
    recordCount: number
    priceRange: {
      min: number | null
      max: number | null
      avg: number
    }
    frequency: number
    timeRange: {
      first: Date | null
      latest: Date | null
    }
  }
}

export default function HistoricalItemDetailPage() {
  const params = useParams()
  const [data, setData] = useState<HistoricalItemData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchHistoricalItemDetail()
  }, [params.id])

  async function fetchHistoricalItemDetail() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/historical-items/${params.id}`)
      if (!response.ok) {
        throw new Error('获取历史采购项详情失败')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('获取历史采购项详情失败:', err)
      setError('加载历史采购项详情失败，请稍后重试')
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

  function getFeatureDisplay() {
    if (!data) return '-'
    if (data.item.type === 'GOODS') {
      return data.item.model || data.item.specification || '-'
    } else if (data.item.type === 'CONSTRUCTION') {
      return data.item.constructionFeature || '-'
    } else if (data.item.type === 'MACHINERY') {
      return data.item.machineryFeature || '-'
    }
    return '-'
  }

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

  if (error || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-red-600 dark:text-red-400">{error || '历史采购项不存在'}</p>
          <button
            onClick={() => window.location.href = '/historical-items'}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            返回列表
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.location.href = '/historical-items'}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
          >
            ← 返回列表
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {data.item.name}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              {getTypeName(data.item.type)}
            </p>
          </div>
        </div>
      </div>

      {/* 基本信息 */}
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                采购项名称
              </label>
              <p className="font-semibold text-gray-900 dark:text-white">
                {data.item.name}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                类型
              </label>
              <Badge variant={getTypeBadgeVariant(data.item.type)}>
                {getTypeName(data.item.type)}
              </Badge>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                特征/型号
              </label>
              <p className="text-gray-900 dark:text-white">{getFeatureDisplay()}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                单位
              </label>
              <p className="text-gray-900 dark:text-white">{data.item.unit}</p>
            </div>
            {data.item.description && (
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  描述
                </label>
                <p className="text-gray-900 dark:text-white">{data.item.description}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 价格统计 */}
      <Card>
        <CardHeader>
          <CardTitle>价格统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20">
              <p className="mb-2 text-sm font-medium text-blue-900 dark:text-blue-200">
                平均单价
              </p>
              <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {formatAmountWithSymbol(data.item.avgPrice)}
              </p>
            </div>
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-900/20">
              <p className="mb-2 text-sm font-medium text-green-900 dark:text-green-200">
                最低单价
              </p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-400">
                {data.item.minPrice ? formatAmountWithSymbol(data.item.minPrice) : '-'}
              </p>
            </div>
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
              <p className="mb-2 text-sm font-medium text-red-900 dark:text-red-200">
                最高单价
              </p>
              <p className="text-2xl font-bold text-red-700 dark:text-red-400">
                {data.item.maxPrice ? formatAmountWithSymbol(data.item.maxPrice) : '-'}
              </p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-900/20">
              <p className="mb-2 text-sm font-medium text-gray-900 dark:text-gray-200">
                价格标准差
              </p>
              <p className="text-2xl font-bold text-gray-700 dark:text-gray-400">
                {data.item.priceStdDev ? formatAmountWithSymbol(data.item.priceStdDev) : '-'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                总采购数量
              </label>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {data.item.totalQuantity} {data.item.unit}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                出现次数
              </label>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {data.item.occurrenceCount} 次
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                首次采购时间
              </label>
              <p className="text-gray-900 dark:text-white">
                {data.item.firstPurchaseDate
                  ? new Date(data.item.firstPurchaseDate).toLocaleDateString('zh-CN')
                  : '-'}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                最近采购时间
              </label>
              <p className="text-gray-900 dark:text-white">
                {data.item.latestPurchaseDate
                  ? new Date(data.item.latestPurchaseDate).toLocaleDateString('zh-CN')
                  : '-'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 历史采购明细 */}
      <Card>
        <CardHeader>
          <CardTitle>历史采购明细</CardTitle>
        </CardHeader>
        <CardContent>
          {data.records.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无采购明细记录
              </p>
            </div>
          ) : (
            <>
              <div className="mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  共 {data.records.length} 条记录
                </p>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>采购日期</TableHead>
                      <TableHead>单价</TableHead>
                      <TableHead>所属项目</TableHead>
                      <TableHead>所属合同</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.records.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="text-gray-900 dark:text-white">
                          {new Date(record.purchaseDate).toLocaleDateString('zh-CN')}
                        </TableCell>
                        <TableCell className="font-semibold text-blue-600 dark:text-blue-400">
                          {formatAmountWithSymbol(record.unitPrice)}
                        </TableCell>
                        <TableCell>
                          {record.projectName ? (
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {record.projectName}
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {record.projectNumber}
                              </p>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              -
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {record.contractNumber ? (
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {record.contractType === 'PURCHASE' ? '采购' : '销售'}合同
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400">
                                {record.contractNumber}
                              </p>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              -
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
