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

interface Contract {
  id: string
  contractNumber: string
  projectId: string
  projectName: string
  projectNumber: string
  type: string
  amount: number
  counterparty: string
  signedAt: Date
  effectiveDate: Date | null
  expiryDate: Date | null
  status: string
  creatorName: string
  invoicesCount: number
  paymentsCount: number
  itemsCount: number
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

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchContracts()
  }, [typeFilter, statusFilter, searchTerm, currentPage])

  async function fetchContracts() {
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

      const response = await fetch(`/api/contracts?${params}`)
      if (!response.ok) {
        throw new Error('获取合同列表失败')
      }

      const data = await response.json()
      setContracts(data.contracts)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取合同列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleDelete(contractId: string, invoicesCount: number, paymentsCount: number) {
    if (invoicesCount > 0 || paymentsCount > 0) {
      alert('合同已有关联的发票或收付款记录，无法删除')
      return
    }

    if (!confirm('确定要删除该合同吗？')) {
      return
    }

    fetch(`/api/contracts/${contractId}`, {
      method: 'DELETE',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert('合同删除成功')
          fetchContracts()
        } else {
          alert(data.error || '删除失败')
        }
      })
      .catch((err) => {
        console.error('删除合同失败:', err)
        alert('删除失败，请稍后重试')
      })
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            合同管理
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            管理所有合同及其相关信息
          </p>
        </div>
        <button
          onClick={() => {
            // TODO: 打开创建合同对话框
            alert('创建合同功能开发中...')
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          新建合同
        </button>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* 合同类型筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                合同类型
              </label>
              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">全部类型</option>
                <option value="PURCHASE">采购合同</option>
                <option value="SALE">销售合同</option>
              </select>
            </div>

            {/* 合同状态筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                合同状态
              </label>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">全部状态</option>
                <option value="DRAFT">草稿</option>
                <option value="ACTIVE">生效</option>
                <option value="COMPLETED">完成</option>
                <option value="TERMINATED">终止</option>
              </select>
            </div>

            {/* 搜索框 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                搜索合同
              </label>
              <input
                type="text"
                placeholder="合同编号、对手方..."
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

      {/* 合同列表 */}
      <Card>
        <CardHeader>
          <CardTitle>合同列表</CardTitle>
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
                  onClick={fetchContracts}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : contracts.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无合同数据
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>合同编号</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>所属项目</TableHead>
                    <TableHead>对手方</TableHead>
                    <TableHead>合同金额</TableHead>
                    <TableHead>签订时间</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>统计</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {contracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">{contract.contractNumber}</TableCell>
                      <TableCell>
                        <Badge variant={contract.type === 'PURCHASE' ? 'info' : 'default'}>
                          {contract.type === 'PURCHASE' ? '采购' : '销售'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{contract.projectName}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {contract.projectNumber}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{contract.counterparty}</TableCell>
                      <TableCell>{formatAmountWithSymbol(contract.amount)}</TableCell>
                      <TableCell>
                        {new Date(contract.signedAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[statusMap[contract.status]] || 'default'}>
                          {statusMap[contract.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>发票 {contract.invoicesCount} 张</p>
                          <p>收付款 {contract.paymentsCount} 条</p>
                          <p>采购项 {contract.itemsCount} 个</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              window.location.href = `/contracts/${contract.id}`
                            }}
                            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                          >
                            查看
                          </button>
                          {contract.status === 'DRAFT' &&
                            contract.invoicesCount === 0 &&
                            contract.paymentsCount === 0 && (
                              <button
                                onClick={() =>
                                  handleDelete(
                                    contract.id,
                                    contract.invoicesCount,
                                    contract.paymentsCount
                                  )
                                }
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
