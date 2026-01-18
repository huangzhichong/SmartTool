'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatAmountWithSymbol } from '@/lib/utils'

interface PaymentData {
  payment: {
    id: string
    paymentNumber: string
    type: string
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
    invoice: {
      id: string
      invoiceNumber: string
      counterparty: string
      amount: number
      taxRate: number
      taxAmount: number
      totalAmount: number
      issuedAt: Date
    } | null
    amount: number
    paymentDate: Date
    counterparty: string
    remarks: string | null
    status: string
    verifiedBy: string | null
    verifiedByName: string | null
    verifiedAt: Date | null
    creator: {
      id: string
      name: string
      email: string
    }
    createdAt: Date
    updatedAt: Date
  }
  attachments: Array<{
    id: string
    fileName: string
    fileSize: number
    mimeType: string
    filePath: string
    uploadedAt: Date
  }>
}

export default function PaymentDetailPage() {
  const params = useParams()
  const [data, setData] = useState<PaymentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPaymentDetail()
  }, [params.id])

  async function fetchPaymentDetail() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/payments/${params.id}`)
      if (!response.ok) {
        throw new Error('获取收付款记录详情失败')
      }

      const result = await response.json()
      setData(result)
    } catch (err) {
      console.error('获取收付款记录详情失败:', err)
      setError('加载收付款记录详情失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerifyPayment() {
    if (!confirm('确定要核对该收付款记录吗？')) {
      return
    }

    try {
      const response = await fetch(`/api/payments/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'VERIFIED',
        }),
      })

      const result = await response.json()
      if (result.success) {
        alert('核对成功')
        fetchPaymentDetail()
      } else {
        alert(result.error || '核对失败')
      }
    } catch (err) {
      console.error('核对失败:', err)
      alert('核对失败，请稍后重试')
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
          <p className="mb-4 text-red-600 dark:text-red-400">{error || '收付款记录不存在'}</p>
          <button
            onClick={() => window.location.href = '/payments'}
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
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => window.location.href = '/payments'}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              ← 返回列表
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {data.payment.paymentNumber}
              </h1>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                {data.payment.type === 'RECEIPT' ? '收款' : '付款'}记录
              </p>
            </div>
          </div>
        </div>
        {data.payment.status === 'PENDING' && (
          <button
            onClick={handleVerifyPayment}
            className="rounded-lg bg-green-600 px-4 py-2 text-white hover:bg-green-700"
          >
            核对通过
          </button>
        )}
      </div>

      {/* 收付款基本信息 */}
      <Card>
        <CardHeader>
          <CardTitle>收付款基本信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                收付款编号
              </label>
              <p className="text-gray-900 dark:text-white">{data.payment.paymentNumber}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                收付款类型
              </label>
              <Badge variant={data.payment.type === 'RECEIPT' ? 'success' : 'warning'}>
                {data.payment.type === 'RECEIPT' ? '收款' : '付款'}
              </Badge>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                金额
              </label>
              <p className={`text-2xl font-bold ${
                data.payment.type === 'RECEIPT' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {formatAmountWithSymbol(data.payment.amount)}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                对手方
              </label>
              <p className="text-gray-900 dark:text-white">{data.payment.counterparty}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                收付款日期
              </label>
              <p className="text-gray-900 dark:text-white">
                {new Date(data.payment.paymentDate).toLocaleDateString('zh-CN')}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                状态
              </label>
              <Badge variant={
                data.payment.status === 'VERIFIED' ? 'success' :
                data.payment.status === 'CANCELLED' ? 'danger' : 'warning'
              }>
                {data.payment.status === 'VERIFIED' ? '已核对' :
                 data.payment.status === 'CANCELLED' ? '已取消' : '待核对'}
              </Badge>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                创建人
              </label>
              <p className="text-gray-900 dark:text-white">{data.payment.creator.name}</p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                创建时间
              </label>
              <p className="text-gray-900 dark:text-white">
                {new Date(data.payment.createdAt).toLocaleDateString('zh-CN')}
              </p>
            </div>
            {data.payment.verifiedBy && (
              <>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    核对人
                  </label>
                  <p className="text-gray-900 dark:text-white">{data.payment.verifiedByName}</p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    核对时间
                  </label>
                  <p className="text-gray-900 dark:text-white">
                    {data.payment.verifiedAt ? new Date(data.payment.verifiedAt).toLocaleDateString('zh-CN') : '-'}
                  </p>
                </div>
              </>
            )}
            {data.payment.remarks && (
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  备注
                </label>
                <p className="text-gray-900 dark:text-white">{data.payment.remarks}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 关联合同信息 */}
      <Card>
        <CardHeader>
          <CardTitle>所属合同</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                合同编号
              </label>
              <p className="font-medium text-gray-900 dark:text-white">
                {data.payment.contract.contractNumber}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                合同类型
              </label>
              <p className="text-gray-900 dark:text-white">
                {data.payment.contract.type === 'PURCHASE' ? '采购合同' : '销售合同'}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                合同金额
              </label>
              <p className="text-gray-900 dark:text-white">
                {formatAmountWithSymbol(data.payment.contract.amount)}
              </p>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                所属项目
              </label>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {data.payment.contract.project.name}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {data.payment.contract.project.projectNumber}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 关联发票信息 */}
      {data.payment.invoice && (
        <Card>
          <CardHeader>
            <CardTitle>关联发票</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  发票号码
                </label>
                <p className="font-medium text-blue-600 dark:text-blue-400">
                  {data.payment.invoice.invoiceNumber}
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  对手方
                </label>
                <p className="text-gray-900 dark:text-white">{data.payment.invoice.counterparty}</p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  发票金额（不含税）
                </label>
                <p className="text-gray-900 dark:text-white">
                  {formatAmountWithSymbol(data.payment.invoice.amount)}
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  税率
                </label>
                <p className="text-gray-900 dark:text-white">
                  {(data.payment.invoice.taxRate * 100).toFixed(0)}%
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  税额
                </label>
                <p className="text-gray-900 dark:text-white">
                  {formatAmountWithSymbol(data.payment.invoice.taxAmount)}
                </p>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  价税合计
                </label>
                <p className="font-semibold text-blue-600 dark:text-blue-400">
                  {formatAmountWithSymbol(data.payment.invoice.totalAmount)}
                </p>
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  开票日期
                </label>
                <p className="text-gray-900 dark:text-white">
                  {new Date(data.payment.invoice.issuedAt).toLocaleDateString('zh-CN')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 附件 */}
      {data.attachments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>附件</CardTitle>
          </CardHeader>
          <CardContent>
            {data.attachments.map((attachment) => (
              <div key={attachment.id} className="mb-4 last:mb-0">
                <div className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {attachment.fileName}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      文件大小: {(attachment.fileSize / 1024).toFixed(2)} KB
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      上传时间: {new Date(attachment.uploadedAt).toLocaleDateString('zh-CN')}
                    </p>
                  </div>
                  <button className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700">
                    下载
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
