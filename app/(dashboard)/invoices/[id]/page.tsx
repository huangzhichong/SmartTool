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

interface InvoiceData {
  invoice: {
    id: string
    invoiceNumber: string
    contract: {
      id: string
      contractNumber: string
      type: string
      amount: number
      project: {
        projectNumber: string
        name: string
        status: string
      }
    }
    counterparty: string
    amount: number
    taxRate: number
    taxAmount: number
    totalAmount: number
    issuedAt: Date
    creator: {
      id: string
      name: string
      email: string
    }
  }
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
  attachments: Array<{
    id: string
    fileName: string
    fileSize: number
    mimeType: string
    filePath: string
    uploadedAt: Date
  }>
  statistics: {
    totalInvoiceAmount: number
    receiptTotal: number
    paymentTotal: number
    balance: number
    paymentsCount: number
  }
}

export default function InvoiceDetailPage() {
  const params = useParams()
  const [data, setData] = useState<InvoiceData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchInvoiceDetail()
  }, [params.id])

  async function fetchInvoiceDetail() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/invoices/${params.id}`)
      if (!response.ok) {
        throw new Error('获取发票详情失败')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('获取发票详情失败:', err)
      setError('加载发票详情失败，请稍后重试')
    } finally {
      setLoading(false)
    }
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
          <p className="mb-4 text-red-600 dark:text-red-400">{error || '发票不存在'}</p>
          <button
            onClick={() => window.location.href = '/invoices'}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            返回发票列表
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
              onClick={() => window.location.href = '/invoices'}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              ← 返回列表
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {data.invoice.invoiceNumber}
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {data.invoice.contract.type === 'PURCHASE' ? '采购合同' : '销售合同'}发票
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 发票基本信息 */}
      <Card>
        <CardHeader>
          <CardTitle>发票基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                发票号码
              </label>
              <p className="text-gray-900 dark:text-white">{data.invoice.invoiceNumber}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                对手方
              </label>
              <p className="text-gray-900 dark:text-white">{data.invoice.counterparty}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                发票金额（不含税）
              </label>
              <p className="text-gray-900 dark:text-white">
                {formatAmountWithSymbol(data.invoice.amount)}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                税率
              </label>
              <p className="text-gray-900 dark:text-white">
                {(data.invoice.taxRate * 100).toFixed(0)}%
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                税额
              </label>
              <p className="text-gray-900 dark:text-white">
                {formatAmountWithSymbol(data.invoice.taxAmount)}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                价税合计
              </label>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatAmountWithSymbol(data.invoice.totalAmount)}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                开票日期
              </label>
              <p className="text-gray-900 dark:text-white">
                {new Date(data.invoice.issuedAt).toLocaleDateString('zh-CN')}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                创建人
              </label>
              <p className="text-gray-900 dark:text-white">{data.invoice.creator.name}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                所属合同
              </label>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {data.invoice.contract.type === 'PURCHASE' ? '采购' : '销售'}合同 - {data.invoice.contract.contractNumber}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  金额: {formatAmountWithSymbol(data.invoice.contract.amount)}
                </p>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                所属项目
              </label>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {data.invoice.contract.project.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {data.invoice.contract.project.projectNumber}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 发票统计 */}
      <Card>
        <CardHeader>
          <CardTitle>收付款统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-4">
            <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                发票总额
              </p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {formatAmountWithSymbol(data.statistics.totalInvoiceAmount)}
              </p>
            </div>
            <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                收款总额
              </p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {formatAmountWithSymbol(data.statistics.receiptTotal)}
              </p>
            </div>
            <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                付款总额
              </p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {formatAmountWithSymbol(data.statistics.paymentTotal)}
              </p>
            </div>
            <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
              <p className="mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                未收付款余额
              </p>
              <p className={`text-2xl font-bold ${
                data.statistics.balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {data.statistics.balance >= 0 ? '+' : ''}
                {formatAmountWithSymbol(data.statistics.balance)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 收付款记录 */}
      <Card>
        <CardHeader>
          <CardTitle>收付款记录</CardTitle>
        </CardHeader>
        <CardContent>
          {data.payments.length === 0 ? (
            <div className="flex h-32 items-center justify-center">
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

      {/* 附件 */}
      {data.attachments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>附件</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>文件名</TableHead>
                  <TableHead>文件大小</TableHead>
                  <TableHead>上传时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.attachments.map((attachment) => (
                  <TableRow key={attachment.id}>
                    <TableCell className="font-medium">{attachment.fileName}</TableCell>
                    <TableCell>{(attachment.fileSize / 1024).toFixed(2)} KB</TableCell>
                    <TableCell>
                      {new Date(attachment.uploadedAt).toLocaleDateString('zh-CN')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
