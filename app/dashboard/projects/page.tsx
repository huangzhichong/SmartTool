'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Project {
  id: string
  projectNumber: string
  name: string
  managerName: string
  status: string
  budget: number
  estimatedCost: number
  actualCost: number
  createdAt: string
}

interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export default function ProjectsPage() {
  const router = useRouter()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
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

    const fetchProjects = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch('/api/projects')
        if (!res.ok) {
          throw new Error('获取项目列表失败')
        }
        const data = await res.json()
        setProjects(data.projects || [])
        setPagination(data.pagination || null)
      } catch (e: any) {
        setError(e.message || '获取项目列表失败')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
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
            <h1 className="text-3xl font-bold text-white">项目管理</h1>
            <p className="mt-2 text-gray-300">查看和管理系统中的项目</p>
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
        ) : projects.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center text-gray-300">
            暂无项目数据
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-gray-900/60 backdrop-blur">
            <table className="min-w-full divide-y divide-white/10">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目编号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目名称
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    项目经理
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    状态
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    立项预算
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    预计成本
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-300">
                    实际成本
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-300">
                    创建时间
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {projects.map((project) => (
                  <tr key={project.id} className="hover:bg-white/5">
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {project.projectNumber}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-100">
                      {project.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-200">
                      {project.managerName}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm">
                      {project.status}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(project.budget || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(project.estimatedCost || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-gray-100">
                      {Number(project.actualCost || 0).toLocaleString('zh-CN', {
                        style: 'currency',
                        currency: 'CNY',
                        maximumFractionDigits: 2,
                      })}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-300">
                      {new Date(project.createdAt).toLocaleString('zh-CN')}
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

