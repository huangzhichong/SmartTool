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

interface ContractData {
  contract: {
    id: string
    contractNumber: string
    type: string
    amount: number
    counterparty: string
    signedAt: Date
    effectiveDate: Date | null
    expiryDate: Date | null
    status: string
    project: {
      id: string
      projectNumber: string
      name: string
      status: string
    }
    creator: {
      id: string
      name: string
      email: string
    }
  }
  invoices: Array<{
    id: string
    invoiceNumber: string
    counterparty: string
    amount: number
    taxRate: number
    taxAmount: number
    totalAmount: number
    issuedAt: Date
  }>
  payments: Array<{
    id: string
    paymentNumber: string
    type: string
    amount: number
    paymentDate: Date
    counterparty: string
    status: string
    remarks: string | null
  }>
  items: Array<{
    id: string
    type: string
    sourceType: string
    name: string
    quantity: number
    unit: string
    unitPrice: number
    totalPrice: number
    estimatedItemName: string | null
  }>
  statistics: {
    invoices: {
      count: number
      totalAmount: number
    }
    payments: {
      receiptCount: number
      paymentCount: number
      receiptTotal: number
      paymentTotal: number
      netBalance: number
    }
    items: {
      count: number
      totalAmount: number
    }
  }
}

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'info'> = {
  '草稿': 'warning',
  '生效': 'success',
  '完成': 'default',
  '终止': 'info',
}

const statusMap: Record<string, string> = {
  DRAFT: '草稿',
  ACTIVE: '生效',
  COMPLETED: '完成',
  TERMINATED: '终止',
}

export default function ContractDetailPage() {
  const params = useParams()
  const [data, setData] = useState<ContractData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState('basic')

  useEffect(() => {
    fetchContractDetail()
  }, [params.id])

  async function fetchContractDetail() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/contracts/${params.id}`)
      if (!response.ok) {
        throw new Error('获取合同详情失败')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('获取合同详情失败:', err)
      setError('加载合同详情失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleStatusChange(newStatus: string) {
    if (!data) return

    if (!confirm(`确认将合同状态改为"${newStatus}"？`)) {
      return
    }

    fetch(`/api/contracts/${data.contract.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status: newStatus,
      }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          alert('状态更新成功')
          fetchContractDetail()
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
          <p className="mb-4 text-red-600 dark:text-red-400">{error || '合同不存在'}</p>
          <button
            onClick={() => window.location.href = '/contracts'}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            返回合同列表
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
              onClick={() => window.location.href = '/contracts'}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              ← 返回列表
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {data.contract.contractNumber}
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {data.contract.type === 'PURCHASE' ? '采购合同' : '销售合同'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {data.contract.status === 'DRAFT' && (
            <button
              onClick={() => {
                alert('编辑合同功能开发中...')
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
            { id: 'invoices', label: '发票' },
            { id: 'payments', label: '收付款' },
            { id: 'items', label: '采购项' },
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
          {/* 合同基本信息 */}
          <Card>
            <CardHeader>
              <CardTitle>合同基本信息</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    合同编号
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.contract.contractNumber}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    合同状态
                  </label>
                  <Badge variant={statusVariant[statusMap[data.contract.status]] || 'default'}>
                    {statusMap[data.contract.status]}
                  </Badge>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    合同类型
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.contract.type === 'PURCHASE' ? '采购合同' : '销售合同'}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    对手方
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.contract.counterparty}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    合同金额
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {formatAmountWithSymbol(data.contract.amount)}
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    签订时间
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {new Date(data.contract.signedAt).toLocaleString('zh-CN')}
                  </p>
                </div>
                {data.contract.effectiveDate && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      生效日期
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(data.contract.effectiveDate).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                )}
                {data.contract.expiryDate && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      到期日期
                    </label>
                    <p className="text-gray-900 dark:text-white">
                      {new Date(data.contract.expiryDate).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                )}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    所属项目
                  </label>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {data.contract.project.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {data.contract.project.projectNumber}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    创建人
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.contract.creator.name}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 合同统计 */}
          <Card>
            <CardHeader>
              <CardTitle>合同统计</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    发票
                  </p>
                  <div className="space-y-2">
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">数量：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.invoices.count} 张
                      </span>
                    </p>
                    <p className="flex justify-between text-sm border-t border-gray-200 pt-2 dark:border-gray-700">
                      <span className="font-medium text-gray-700 dark:text-gray-300">总额：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatAmountWithSymbol(data.statistics.invoices.totalAmount)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    收付款
                  </p>
                  <div className="space-y-2">
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">收款：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.payments.receiptCount} 条
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">付款：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.payments.paymentCount} 条
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">收款总额：</span>
                      <span className="font-medium text-green-600 dark:text-green-400">
                        {formatAmountWithSymbol(data.statistics.payments.receiptTotal)}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">付款总额：</span>
                      <span className="font-medium text-red-600 dark:text-red-400">
                        {formatAmountWithSymbol(data.statistics.payments.paymentTotal)}
                      </span>
                    </p>
                    <p className="flex justify-between text-sm border-t border-gray-200 pt-2 dark:border-gray-700">
                      <span className="font-medium text-gray-700 dark:text-gray-300">净收支：</span>
                      <span
                        className={`font-medium ${
                          data.statistics.payments.netBalance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {data.statistics.payments.netBalance >= 0 ? '+' : ''}
                        {formatAmountWithSymbol(data.statistics.payments.netBalance)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
                  <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    采购项
                  </p>
                  <div className="space-y-2">
                    <p className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">数量：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {data.statistics.items.count} 个
                      </span>
                    </p>
                    <p className="flex justify-between text-sm border-t border-gray-200 pt-2 dark:border-gray-700">
                      <span className="font-medium text-gray-700 dark:text-gray-300">总额：</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatAmountWithSymbol(data.statistics.items.totalAmount)}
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
                {data.contract.status === 'DRAFT' && (
                  <>
                    <button
                      onClick={() => handleStatusChange('ACTIVE')}
                      className="w-full rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                    >
                      生效
                    </button>
                    <button
                      onClick={() => handleStatusChange('TERMINATED')}
                      className="w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                      终止
                    </button>
                  </>
                )}
                {data.contract.status === 'ACTIVE' && (
                  <>
                    <button
                      onClick={() => handleStatusChange('COMPLETED')}
                      className="w-full rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                      完成
                    </button>
                    <button
                      onClick={() => handleStatusChange('TERMINATED')}
                      className="w-full rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                      终止
                    </button>
                  </>
                )}
                {data.contract.status === 'COMPLETED' && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                    合同已完成
                  </p>
                )}
                {data.contract.status === 'TERMINATED' && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                    合同已终止
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 发票标签页 */}
      {activeTab === 'invoices' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>发票列表</CardTitle>
              <button
                onClick={() => alert('添加发票功能开发中...')}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                添加发票
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {data.invoices.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无发票
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>发票号码</TableHead>
                    <TableHead>对手方</TableHead>
                    <TableHead>发票金额</TableHead>
                    <TableHead>税率</TableHead>
                    <TableHead>税额</TableHead>
                    <TableHead>价税合计</TableHead>
                    <TableHead>开票日期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>{invoice.counterparty}</TableCell>
                      <TableCell>{formatAmountWithSymbol(invoice.amount)}</TableCell>
                      <TableCell>{(invoice.taxRate * 100).toFixed(0)}%</TableCell>
                      <TableCell>{formatAmountWithSymbol(invoice.taxAmount)}</TableCell>
                      <TableCell>{formatAmountWithSymbol(invoice.totalAmount)}</TableCell>
                      <TableCell>
                        {new Date(invoice.issuedAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* 收付款标签页 */}
      {activeTab === 'payments' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>收付款记录</CardTitle>
              <button
                onClick={() => alert('添加收付款功能开发中...')}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >
                添加收付款
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {data.payments.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无收付款记录
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>收付款编号</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>金额</TableHead>
                    <TableHead>对手方</TableHead>
                    <TableHead>收付款日期</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">{payment.paymentNumber}</TableCell>
                      <TableCell>
                        <Badge variant={payment.type === 'RECEIPT' ? 'success' : 'warning'}>
                          {payment.type === 'RECEIPT' ? '收款' : '付款'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            payment.type === 'RECEIPT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          }
                        >
                          {formatAmountWithSymbol(payment.amount)}
                        </span>
                      </TableCell>
                      <TableCell>{payment.counterparty}</TableCell>
                      <TableCell>
                        {new Date(payment.paymentDate).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={payment.status === 'VERIFIED' ? 'success' : 'warning'}>
                          {payment.status === 'VERIFIED' ? '已核对' : '待核对'}
                        </Badge>
                      </TableCell>
                      <TableCell>{payment.remarks || '-'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* 采购项标签页 */}
      {activeTab === 'items' && (
        <Card>
          <CardHeader>
            <CardTitle>采购项</CardTitle>
          </CardHeader>
          <CardContent>
            {data.items.length === 0 ? (
              <div className="flex h-64 items-center justify-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  暂无采购项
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
                    <TableHead>关联预计项</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.items.map((item) => (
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
                      <TableCell>{item.estimatedItemName || '-'}</TableCell>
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
