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

interface Invoice {
  id: string
  invoiceNumber: string
  contractId: string
  contractNumber: string
  contractType: string
  contractAmount: number
  projectId: string
  projectName: string
  projectNumber: string
  counterparty: string
  amount: number
  taxRate: number
  taxAmount: number
  totalAmount: number
  issuedAt: Date
  creatorName: string
}

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchInvoices()
  }, [searchTerm, currentPage])

  async function fetchInvoices() {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      })

      if (searchTerm) {
        params.append('search', searchTerm)
      }

      const response = await fetch(`/api/invoices?${params}`)
      if (!response.ok) {
        throw new Error('获取发票列表失败')
      }

      const data = await response.json()
      setInvoices(data.invoices)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取发票列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleDelete(invoiceId: string) {
    if (!confirm('确定要删除该发票吗？')) {
      return
    }

    fetch(`/api/invoices/${invoiceId}`, {
      method: 'DELETE',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert('发票删除成功')
          fetchInvoices()
        } else {
          alert(data.error || '删除失败')
        }
      })
      .catch((err) => {
        console.error('删除发票失败:', err)
        alert('删除失败，请稍后重试')
      })
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            发票管理
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            管理所有发票及其相关信息
          </p>
        </div>
        <button
          onClick={() => {
            // TODO: 打开创建发票对话框
            alert('创建发票功能开发中...')
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          新建发票
        </button>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* 搜索框 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                搜索发票
              </label>
              <input
                type="text"
                placeholder="发票号码、对手方..."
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

      {/* 发票列表 */}
      <Card>
        <CardHeader>
          <CardTitle>发票列表</CardTitle>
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
                  onClick={fetchInvoices}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : invoices.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无发票数据
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>发票号码</TableHead>
                    <TableHead>所属合同</TableHead>
                    <TableHead>所属项目</TableHead>
                    <TableHead>对手方</TableHead>
                    <TableHead>发票金额</TableHead>
                    <TableHead>税率</TableHead>
                    <TableHead>税额</TableHead>
                    <TableHead>价税合计</TableHead>
                    <TableHead>开票日期</TableHead>
                    <TableHead>创建人</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.invoiceNumber}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {invoice.contractType === 'PURCHASE' ? '采购' : '销售'}合同
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {invoice.contractNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {invoice.projectName}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {invoice.projectNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{invoice.counterparty}</TableCell>
                      <TableCell>{formatAmountWithSymbol(invoice.amount)}</TableCell>
                      <TableCell>{(invoice.taxRate * 100).toFixed(0)}%</TableCell>
                      <TableCell>{formatAmountWithSymbol(invoice.taxAmount)}</TableCell>
                      <TableCell className="font-semibold">
                        {formatAmountWithSymbol(invoice.totalAmount)}
                      </TableCell>
                      <TableCell>
                        {new Date(invoice.issuedAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell>{invoice.creatorName}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              window.location.href = `/invoices/${invoice.id}`
                            }}
                            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                          >
                            查看
                          </button>
                          <button
                            onClick={() => handleDelete(invoice.id)}
                            className="rounded bg-red-600 px-2 py-1 text-xs text-white hover:bg-red-700"
                          >
                            删除
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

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
