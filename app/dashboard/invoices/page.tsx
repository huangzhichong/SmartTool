'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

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
  issuedAt: string
  creatorId: string
  creatorName: string
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function InvoicesPage() {
  const router = useRouter()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [invoices, setInvoices] = useState<Invoice[]>([])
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

    const fetchInvoices = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/invoices')
        if (!res.ok) {
          throw new Error('获取发票列表失败')
        }
        const data = await res.json()
        setInvoices(data.invoices || [])
        setPagination(data.pagination || null)
      } catch (e: any) {
        setError(e.message || '获取发票列表失败')
      } finally {
        setLoading(false)
      }
    }

    fetchInvoices()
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
            <h1 className="text-3xl font-bold text-white">发票管理</h1>
            <p className="mt-2 text-gray-300">查看和管理系统中的发票</p>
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
        ) : invoices.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            暂无发票数据
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    发票号码
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    合同编号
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
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    发票金额
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    税率
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    税额
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    价税合计
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    开票日期
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    创建人
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {invoices.map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.invoiceNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.projectNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.projectName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.contractNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.contractType}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(invoice.contractAmount || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.counterparty}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(invoice.amount || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {`${((invoice.taxRate || 0) * 100).toFixed(0)}%`}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(invoice.taxAmount || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(invoice.totalAmount || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.issuedAt
                        ? new Date(invoice.issuedAt).toLocaleDateString('zh-CN')
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {invoice.creatorName}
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

