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

interface ProjectData {
  project: {
    id: string
    projectNumber: string
    name: string
    description?: string
    creator: { id: string; name: string; email: string }
    manager: { id: string; name: string; email: string } | null
    managerName: string
    status: string
    budget: number
    estimatedDuration: number | null
    estimatedCost: number
    actualCost: number
    createdAt: Date
    approvedAt: Date | null
    startedAt: Date | null
    completedAt: Date | null
    actualDuration: number | null
    durationDifference: number | null
    isEstimatedLocked: boolean
    estimatedItems: any[]
  }
  contracts: Array<{
    id: string
    contractNumber: string
    type: string
    amount: number
    counterparty: string
    signedAt: Date
    status: string
    invoicesCount: number
    paymentsCount: number
  }>
  statusLogs: Array<{
    id: string
    oldStatus: string | null
    newStatus: string
    changerName: string
    changedAt: Date
    remarks: string | null
  }>
  estimatedItems: Array<{
    id: string
    type: string
    name: string
    model: string | null
    quantity: number
    unit: string
    unitPrice: number
    totalPrice: number
  }>
  actualItems: Array<{
    id: string
    type: string
    sourceType: string
    name: string
    quantity: number
    unit: string
    unitPrice: number
    totalPrice: number
  }>
  statistics: {
    estimated: {
      total: number
      totalCost: number
      costByType: { goods: number; construction: number; machinery: number }
    }
    actual: {
      total: number
      totalCost: number
      costByType: { goods: number; construction: number; machinery: number }
    }
  }
}

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'info'> = {
  '未审批': 'warning',
  '立项通过': 'info',
  '建设中': 'success',
  '完成': 'default',
}

const statusMap: Record<string, string> = {
  PENDING: '未审批',
  APPROVED: '立项通过',
  IN_PROGRESS: '建设中',
  COMPLETED: '完成',
}

export default function ProjectDetailPage() {
  const params = useParams()
  const [data, setData] = useState<ProjectData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('basic')

  useEffect(() => {
    fetchProjectDetail()
  }, [params.id])

  async function fetchProjectDetail() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/projects/${params.id}`)
      if (!response.ok) {
        throw new Error('获取项目详情失败')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('获取项目详情失败:', err)
      setError('加载项目详情失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleStatusChange(newStatus: string) {
    if (!data) return

    const confirmMessages: Record<string, string> = {
      'APPROVED': '确认将项目状态改为"立项通过"？此操作将锁定预计采购项。',
      'IN_PROGRESS': '确认将项目状态改为"建设中"？此操作将记录开工时间。',
      'COMPLETED': '确认将项目状态改为"完成"？此操作将计算实际工期。',
    }

    if (!confirm(confirmMessages[newStatus] || `确认将项目状态改为"${newStatus}"？`)) {
      return
    }

    const remarks = prompt('请输入备注（可选）：')

    fetch(`/api/projects/${data.project.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: newStatus,
        remarks,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          alert('状态更新成功')
          fetchProjectDetail()
        } else {
          alert(result.error || '更新失败')
        }
      })
      .catch((err) => {
        console.error('更新状态失败:', err)
        alert('更新失败，请稍后重试')
      })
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
          <p className="mb-4 text-red-600 dark:text-red-400">{error || '项目不存在'}</p>
          <button
            onClick={() => window.location.href = '/projects'}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            返回项目列表
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.href = '/projects'}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              ← 返回列表
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {data.project.name}
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {data.project.projectNumber}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {data.project.status === 'PENDING' && (
            <button
              onClick={() => {
                alert('编辑项目功能开发中...')
              }}
              className="rounded-lg border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
            >
              编辑
            </button>
          )}
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex gap-4">
          {[
            { id: 'basic', label: '基本信息' },
            { id: 'estimated', label: '预计采购项' },
            { id: 'actual', label: '实际采购项' },
            { id: 'contracts', label: '合同' },
            { id: 'logs', label: '状态日志' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* 基本信息标签页 */}
      {activeTab === 'basic' && (
        <div className="space-y-6">
          {/* 项目基本信息 */}
          <Card>
            <CardHeader>
              <CardTitle>项目基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    项目编号
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.project.projectNumber}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    项目状态
                  </label>
                  <Badge variant={statusVariant[statusMap[data.project.status]] || 'default'}>
                    {statusMap[data.project.status]}
                  </Badge>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    项目经理
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.project.managerName}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    创建人
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.project.creator.name}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    立项预算
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {formatAmountWithSymbol(data.project.budget)}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    预计工期
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.project.estimatedDuration
                      ? `${data.project.estimatedDuration} 天`
                      : '未设置'}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    预计成本
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {formatAmountWithSymbol(data.project.estimatedCost)}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    实际成本
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {formatAmountWithSymbol(data.project.actualCost)}
                  </p>
                </div>
                {data.project.approvedAt && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      立项通过时间
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(data.project.approvedAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                )}
                {data.project.startedAt && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      开工时间
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(data.project.startedAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                )}
                {data.project.completedAt && (
                  <>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        完工时间
                      </label>
                      <p className="text-gray-900 dark:text-white">
                        {new Date(data.project.completedAt).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        实际工期
                      </label>
                      <p className="text-gray-900 dark:text-white">
                        {data.project.actualDuration} 天
                      </p>
                    </div>
                    {data.project.durationDifference !== null && (
                      <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                          工期差异
                        </label>
                        <p
                          className={`text-gray-900 dark:text-white ${
                            data.project.durationDifference > 0 ? 'text-red-600' : data.project.durationDifference < 0 ? 'text-green-600' : ''
                          }`}
                        >
                          {data.project.durationDifference > 0 ? '+' : ''}{data.project.durationDifference} 天
                        </p>
                      </div>
                    )}
                  </>
                )}
              </div>
              {data.project.description && (
                <div className="mt-6">
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    项目描述
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.project.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* 项目统计 */}
          <Card>
            <CardHeader>
              <CardTitle>采购项统计</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    预计采购项
                  </p>
                  <div className="space-y-2">
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">总数：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.estimated.total}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">货物：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.estimated.costByType.goods}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">施工：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.estimated.costByType.construction}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">机械：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.estimated.costByType.machinery}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm border-t border-gray-200 pt-2 dark:border-gray-700">
                      <span className="font-medium text-gray-700 dark:text-gray-300">总计：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatAmountWithSymbol(data.statistics.estimated.totalCost)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    实际采购项
                  </p>
                  <div className="space-y-2">
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">总数：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.actual.total}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">货物：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.actual.costByType.goods}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">施工：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.actual.costByType.construction}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">机械：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.actual.costByType.machinery}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm border-t border-gray-200 pt-2 dark:border-gray-700">
                      <span className="font-medium text-gray-700 dark:text-gray-300">总计：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatAmountWithSymbol(data.statistics.actual.totalCost)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 状态变更 */}
          <Card>
            <CardHeader>
              <CardTitle>状态变更</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {data.project.status !== 'APPROVED' && data.project.status !== 'IN_PROGRESS' && data.project.status !== 'COMPLETED' && (
                  <button
                    onClick={() => handleStatusChange('APPROVED')}
                    disabled={data.project.estimatedItems.length === 0}
                    className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    立项通过
                  </button>
                )}
                {data.project.status === 'APPROVED' && (
                  <button
                    onClick={() => handleStatusChange('IN_PROGRESS')}
                    className="w-full rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                  >
                    开始建设
                  </button>
                )}
                {data.project.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => handleStatusChange('COMPLETED')}
                    className="w-full rounded-lg bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
                  >
                    项目完成
                  </button>
                )}
                {data.project.status === 'COMPLETED' && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                    项目已完成
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 预计采购项标签页 */}
      {activeTab === 'estimated' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>预计采购项</CardTitle>
              {!data.project.isEstimatedLocked && (
                <button
                  onClick={() => alert('添加预计采购项功能开发中...')}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                  添加采购项
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {data.estimatedItems.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无预计采购项
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>类型</TableHead>
                    <TableHead>名称</TableHead>
                    <TableHead>规格</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>单位</TableHead>
                    <TableHead>单价</TableHead>
                    <TableHead>小计</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.estimatedItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        {item.type === 'GOODS' ? '货物' : item.type === 'CONSTRUCTION' ? '施工' : '机械'}
                      </TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.model || '-'}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>{formatAmountWithSymbol(item.unitPrice)}</TableCell>
                      <TableCell>{formatAmountWithSymbol(item.totalPrice)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* 实际采购项标签页 */}
      {activeTab === 'actual' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>实际采购项</CardTitle>
              {data.project.status === 'IN_PROGRESS' && (
                <button
                  onClick={() => alert('添加实际采购项功能开发中...')}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                  添加采购项
                </button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {data.actualItems.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无实际采购项
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>类型</TableHead>
                    <TableHead>来源</TableHead>
                    <TableHead>名称</TableHead>
                    <TableHead>数量</TableHead>
                    <TableHead>单位</TableHead>
                    <TableHead>单价</TableHead>
                    <TableHead>小计</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.actualItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        {item.type === 'GOODS' ? '货物' : item.type === 'CONSTRUCTION' ? '施工' : '机械'}
                      </TableCell>
                      <TableCell>
                        {item.sourceType === 'CONTRACT' ? '合同' : item.sourceType === 'MANUAL' ? '手动' : '导入'}
                      </TableCell>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell>{formatAmountWithSymbol(item.unitPrice)}</TableCell>
                      <TableCell>{formatAmountWithSymbol(item.totalPrice)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* 合同标签页 */}
      {activeTab === 'contracts' && (
        <Card>
          <CardHeader>
            <CardTitle>关联合同</CardTitle>
          </CardHeader>
          <CardContent>
            {data.contracts.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无合同
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>合同编号</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>对手方</TableHead>
                    <TableHead>金额</TableHead>
                    <TableHead>签订时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>发票</TableHead>
                    <TableHead>收付款</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.contracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">{contract.contractNumber}</TableCell>
                      <TableCell>
                        {contract.type === 'PURCHASE' ? '采购' : '销售'}
                      </TableCell>
                      <TableCell>{contract.counterparty}</TableCell>
                      <TableCell>{formatAmountWithSymbol(contract.amount)}</TableCell>
                      <TableCell>
                        {new Date(contract.signedAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={contract.status === 'ACTIVE' ? 'success' : 'default'}>
                          {contract.status === 'ACTIVE' ? '生效' : contract.status === 'DRAFT' ? '草稿' : contract.status === 'COMPLETED' ? '完成' : '终止'}
                        </Badge>
                      </TableCell>
                      <TableCell>{contract.invoicesCount} 张</TableCell>
                      <TableCell>{contract.paymentsCount} 条</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* 状态日志标签页 */}
      {activeTab === 'logs' && (
        <Card>
          <CardHeader>
            <CardTitle>状态变更日志</CardTitle>
          </CardHeader>
          <CardContent>
            {data.statusLogs.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无状态变更记录
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>变更时间</TableHead>
                    <TableHead>操作人</TableHead>
                    <TableHead>旧状态</TableHead>
                    <TableHead>新状态</TableHead>
                    <TableHead>备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.statusLogs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>
                        {new Date(log.changedAt).toLocaleString('zh-CN')}
                      </TableCell>
                      <TableCell>{log.changerName}</TableCell>
                      <TableCell>
                        {log.oldStatus ? statusMap[log.oldStatus] : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[statusMap[log.newStatus]] || 'default'}>
                          {statusMap[log.newStatus]}
                        </Badge>
                      </TableCell>
                      <TableCell>{log.remarks || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
