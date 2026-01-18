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

interface Payment {
  id: string
  paymentNumber: string
  type: string
  contractId: string
  contractNumber: string
  contractType: string
  contractAmount: number
  projectId: string
  projectName: string
  projectNumber: string
  invoiceId: string | null
  invoiceNumber: string | null
  invoiceAmount: number | null
  amount: number
  paymentDate: Date
  counterparty: string
  remarks: string | null
  status: string
  creatorName: string
  verifiedByName: string | null
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchPayments()
  }, [typeFilter, statusFilter, searchTerm, currentPage])

  async function fetchPayments() {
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

      if (statusFilter !== 'all') {
        params.append('status', statusFilter)
      }

      if (searchTerm) {
        params.append('search', searchTerm)
      }

      const response = await fetch(`/api/payments?${params}`)
      if (!response.ok) {
        throw new Error('获取收付款记录列表失败')
      }

      const data = await response.json()
      setPayments(data.payments)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取收付款记录列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleDelete(paymentId: string) {
    if (!confirm('确定要删除该收付款记录吗？')) {
      return
    }

    fetch(`/api/payments/${paymentId}`, {
      method: 'DELETE',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert('收付款记录删除成功')
          fetchPayments()
        } else {
          alert(data.error || '删除失败')
        }
      })
      .catch((err) => {
        console.error('删除收付款记录失败:', err)
        alert('删除失败，请稍后重试')
      })
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            收付款管理
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            管理所有收付款记录及其核对状态
          </p>
        </div>
        <button
          onClick={() => {
            // TODO: 打开创建收付款对话框
            alert('创建收付款记录功能开发中...')
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          新建收付款
        </button>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* 收付款类型筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                收付款类型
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
                <option value="RECEIPT">收款</option>
                <option value="PAYMENT">付款</option>
              </select>
            </div>

            {/* 状态筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                核对状态
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">全部</option>
                <option value="PENDING">待核对</option>
                <option value="VERIFIED">已核对</option>
                <option value="CANCELLED">已取消</option>
              </select>
            </div>

            {/* 搜索框 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                搜索收付款
              </label>
              <input
                type="text"
                placeholder="收付款编号、对手方..."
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

      {/* 收付款记录列表 */}
      <Card>
        <CardHeader>
          <CardTitle>收付款记录列表</CardTitle>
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
                  onClick={fetchPayments}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : payments.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无收付款记录
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>收付款编号</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>金额</TableHead>
                      <TableHead>对手方</TableHead>
                      <TableHead>收付款日期</TableHead>
                      <TableHead>所属合同</TableHead>
                      <TableHead>所属项目</TableHead>
                      <TableHead>关联发票</TableHead>
                      <TableHead>状态</TableHead>
                      <TableHead>核对人</TableHead>
                      <TableHead>操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">
                          {payment.paymentNumber}
                        </TableCell>
                        <TableCell>
                          <Badge variant={payment.type === 'RECEIPT' ? 'success' : 'warning'}>
                            {payment.type === 'RECEIPT' ? '收款' : '付款'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className={
                            payment.type === 'RECEIPT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          }>
                            {formatAmountWithSymbol(payment.amount)}
                          </span>
                        </TableCell>
                        <TableCell>{payment.counterparty}</TableCell>
                        <TableCell>
                          {new Date(payment.paymentDate).toLocaleDateString('zh-CN')}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {payment.contractType === 'PURCHASE' ? '采购' : '销售'}合同
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {payment.contractNumber}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">
                              {payment.projectName}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {payment.projectNumber}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          {payment.invoiceNumber ? (
                            <div>
                              <p className="font-medium text-blue-600 dark:text-blue-400">
                                {payment.invoiceNumber}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {formatAmountWithSymbol(payment.invoiceAmount || 0)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              -
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            payment.status === 'VERIFIED' ? 'success' :
                            payment.status === 'CANCELLED' ? 'danger' : 'warning'
                          }>
                            {payment.status === 'VERIFIED' ? '已核对' :
                             payment.status === 'CANCELLED' ? '已取消' : '待核对'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {payment.verifiedByName || '-'}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                window.location.href = `/payments/${payment.id}`
                              }}
                              className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                            >
                              查看
                            </button>
                            {payment.status === 'PENDING' && (
                              <button
                                onClick={() => handleDelete(payment.id)}
                                className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                              >
                                删除
                              </button>
                            )}
                          </div>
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
