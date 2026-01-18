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

interface Project {
  id: string
  projectNumber: string
  name: string
  description?: string
  creatorName: string
  managerName: string
  status: string
  budget: number
  estimatedCost: number
  actualCost: number
  createdAt: Date
  contractsCount: number
  estimatedItemsCount: number
  actualItemsCount: number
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

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    fetchProjects()
  }, [statusFilter, searchTerm, currentPage])

  async function fetchProjects() {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      })

      if (statusFilter !== 'all') {
        params.append('status', statusFilter)
      }

      if (searchTerm) {
        params.append('search', searchTerm)
      }

      const response = await fetch(`/api/projects?${params}`)
      if (!response.ok) {
        throw new Error('获取项目列表失败')
      }

      const data = await response.json()
      setProjects(data.projects)
      setTotalPages(data.pagination.totalPages)
    } catch (err) {
      console.error('获取项目列表失败:', err)
      setError('加载数据失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  function handleDelete(projectId: string, projectStatus: string) {
    if (projectStatus !== 'PENDING') {
      alert('只有"未审批"状态的项目可以删除')
      return
    }

    if (!confirm('确定要删除该项目吗？')) {
      return
    }

    fetch(`/api/projects/${projectId}`, {
      method: 'DELETE',
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          alert('项目删除成功')
          fetchProjects()
        } else {
          alert(data.error || '删除失败')
        }
      })
      .catch((err) => {
        console.error('删除项目失败:', err)
        alert('删除失败，请稍后重试')
      })
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和操作 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            项目管理
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            管理所有项目及其详细信息
          </p>
        </div>
        <button
          onClick={() => {
            // TODO: 打开创建项目对话框
            alert('创建项目功能开发中...')
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          新建项目
        </button>
      </div>

      {/* 筛选和搜索 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            {/* 状态筛选 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                项目状态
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
                <option value="PENDING">未审批</option>
                <option value="APPROVED">立项通过</option>
                <option value="IN_PROGRESS">建设中</option>
                <option value="COMPLETED">完成</option>
              </select>
            </div>

            {/* 搜索框 */}
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                搜索项目
              </label>
              <input
                type="text"
                placeholder="项目编号、名称、项目经理..."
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

      {/* 项目列表 */}
      <Card>
        <CardHeader>
          <CardTitle>项目列表</CardTitle>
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
                  onClick={fetchProjects}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                >
                  重试
                </button>
              </div>
            </div>
          ) : projects.length === 0 ? (
            <div className="flex h-64 items-center justify-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                暂无项目数据
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>项目编号</TableHead>
                    <TableHead>项目名称</TableHead>
                    <TableHead>项目经理</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>立项预算</TableHead>
                    <TableHead>实际成本</TableHead>
                    <TableHead>采购项</TableHead>
                    <TableHead>创建时间</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {projects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell className="font-medium">{project.projectNumber}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{project.name}</p>
                          {project.description && (
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {project.description}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{project.managerName}</TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[statusMap[project.status]] || 'default'}>
                          {statusMap[project.status]}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatAmountWithSymbol(project.budget)}</TableCell>
                      <TableCell>{formatAmountWithSymbol(project.actualCost)}</TableCell>
                      <TableCell>
                        <span className="text-sm">
                          预计 {project.estimatedItemsCount} / 实际 {project.actualItemsCount}
                        </span>
                      </TableCell>
                      <TableCell>
                        {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              window.location.href = `/projects/${project.id}`
                            }}
                            className="rounded bg-blue-600 px-2 py-1 text-xs text-white hover:bg-blue-700"
                          >
                            查看
                          </button>
                          {project.status === 'PENDING' && (
                            <button
                              onClick={() => handleDelete(project.id, project.status)}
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
