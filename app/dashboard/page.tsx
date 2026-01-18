'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // 检查是否已登录
    const isLoggedIn = localStorage.getItem('isLoggedIn')
    if (isLoggedIn !== 'true') {
      router.push('/')
    } else {
      setIsLoading(false)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn')
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <div className="text-white text-xl">加载中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* 顶部导航栏 */}
      <nav className="bg-gray-900/50 backdrop-blur-lg border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <span className="text-2xl">🚀</span>
              <span className="text-xl font-bold text-white">AI项目管理系统</span>
            </div>

            {/* 用户信息 */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-white">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                  <span className="text-sm font-bold">管</span>
                </div>
                <span className="text-sm">管理员</span>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容区域 */}
      <div className="flex">
        {/* 左侧边栏 */}
        <aside className="w-64 bg-gray-900/50 backdrop-blur-lg border-r border-white/10 min-h-[calc(100vh-64px)]">
          <nav className="p-4 space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-blue-600 text-white font-medium"
            >
              <span>📊</span>
              <span>首页概览</span>
            </Link>
            <Link
              href="/dashboard/projects"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>🎯</span>
              <span>项目管理</span>
            </Link>
            <Link
              href="/dashboard/contracts"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>📄</span>
              <span>合同管理</span>
            </Link>
            <Link
              href="/dashboard/purchase-items"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>🛒</span>
              <span>采购项管理</span>
            </Link>
            <Link
              href="/dashboard/invoices"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>📑</span>
              <span>发票管理</span>
            </Link>
            <Link
              href="/dashboard/payments"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>💳</span>
              <span>收付款管理</span>
            </Link>
            <Link
              href="/dashboard/historical-items"
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 transition-colors"
            >
              <span>📚</span>
              <span>历史采购记录</span>
            </Link>
          </nav>
        </aside>

        {/* 右侧内容区 */}
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* 标题 */}
            <div>
              <h1 className="text-3xl font-bold text-white">首页概览</h1>
              <p className="mt-2 text-gray-400">欢迎使用AI项目管理系统</p>
            </div>

            {/* 统计卡片 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">项目总数</p>
                    <p className="text-3xl font-bold text-white mt-2">12</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <span className="text-2xl">🎯</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-green-400 text-sm">
                  <span>+3</span>
                  <span className="ml-1 text-gray-400">本月新增</span>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">合同总数</p>
                    <p className="text-3xl font-bold text-white mt-2">28</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
                    <span className="text-2xl">📄</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-green-400 text-sm">
                  <span>+5</span>
                  <span className="ml-1 text-gray-400">本月新增</span>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">发票总数</p>
                    <p className="text-3xl font-bold text-white mt-2">156</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center">
                    <span className="text-2xl">📑</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-green-400 text-sm">
                  <span>+12</span>
                  <span className="ml-1 text-gray-400">本月新增</span>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">收付款记录</p>
                    <p className="text-3xl font-bold text-white mt-2">89</p>
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                    <span className="text-2xl">💳</span>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-green-400 text-sm">
                  <span>+8</span>
                  <span className="ml-1 text-gray-400">本月新增</span>
                </div>
              </div>
            </div>

            {/* 项目状态分布 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <h2 className="text-xl font-bold text-white mb-4">项目状态分布</h2>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-400">未审批</span>
                      <span className="text-white">3</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '25%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-400">立项通过</span>
                      <span className="text-white">2</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-blue-500 h-2 rounded-full" style={{ width: '16.67%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-400">建设中</span>
                      <span className="text-white">5</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-purple-500 h-2 rounded-full" style={{ width: '41.67%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-gray-400">完成</span>
                      <span className="text-white">2</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '16.67%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
                <h2 className="text-xl font-bold text-white mb-4">近期项目</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <p className="text-white font-medium">智能化改造项目</p>
                      <p className="text-gray-400 text-sm">2024-01-15</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400">
                      建设中
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <p className="text-white font-medium">数据中心建设项目</p>
                      <p className="text-gray-400 text-sm">2024-01-10</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400">
                      未审批
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <p className="text-white font-medium">园区升级改造</p>
                      <p className="text-gray-400 text-sm">2024-01-05</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                      完成
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 快速操作 */}
            <div className="bg-gray-800/50 backdrop-blur-lg rounded-xl p-6 border border-white/10">
              <h2 className="text-xl font-bold text-white mb-4">快速操作</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Link
                  href="/dashboard/projects/new"
                  className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <span className="text-3xl mb-2">➕</span>
                  <span className="text-white font-medium">新建项目</span>
                </Link>
                <Link
                  href="/dashboard/contracts/new"
                  className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <span className="text-3xl mb-2">📄</span>
                  <span className="text-white font-medium">新建合同</span>
                </Link>
                <Link
                  href="/dashboard/invoices/new"
                  className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <span className="text-3xl mb-2">📑</span>
                  <span className="text-white font-medium">新建发票</span>
                </Link>
                <Link
                  href="/dashboard/payments/new"
                  className="flex flex-col items-center justify-center p-6 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <span className="text-3xl mb-2">💳</span>
                  <span className="text-white font-medium">新建收付款</span>
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
