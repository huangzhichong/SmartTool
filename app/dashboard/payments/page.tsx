'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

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
  paymentDate: string
  counterparty: string
  remarks: string | null
  status: string
  creatorId: string
  creatorName: string
  verifiedBy: string | null
  verifiedByName: string | null
  verifiedAt: string | null
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function PaymentsPage() {
  const router = useRouter()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [payments, setPayments] = useState<Payment[]>([])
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

    const fetchPayments = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/payments')
        if (!res.ok) {
          throw new Error('获取收付款记录失败')
        }
        const data = await res.json()
        setPayments(data.payments || [])
        setPagination(data.pagination || null)
      } catch (e: any) {
        setError(e.message || '获取收付款记录失败')
      } finally {
        setLoading(false)
      }
    }

    fetchPayments()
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

  const getTypeLabel = (type: string) => {
    if (type === 'RECEIPT') return '收款'
    if (type === 'PAYMENT') return '付款'
    return type
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">收付款管理</h1>
            <p className="mt-2 text-gray-300">查看系统中的收付款记录</p>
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
        ) : payments.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            暂无收付款数据
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    收付款编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    类型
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
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    合同金额
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    发票编号
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    发票金额
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    收付款金额
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    收付款日期
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    对手方
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    状态
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    创建人
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    审核人
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    审核时间
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payments.map((payment) => (
                  <tr key={payment.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.paymentNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {getTypeLabel(payment.type)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.projectNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.projectName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.contractNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {formatCurrency(payment.contractAmount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.invoiceNumber || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {payment.invoiceAmount !== null
                        ? formatCurrency(payment.invoiceAmount)
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {formatCurrency(payment.amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.paymentDate
                        ? new Date(payment.paymentDate).toLocaleDateString('zh-CN')
                        : '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.counterparty}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.status}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.creatorName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.verifiedByName || '-'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {payment.verifiedAt
                        ? new Date(payment.verifiedAt).toLocaleDateString('zh-CN')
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

