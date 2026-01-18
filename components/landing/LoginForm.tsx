'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import GlassCard from './GlassCard'

export default function LoginForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // 模拟登录请求
    setTimeout(() => {
      if (formData.username && formData.password) {
        // 登录成功，跳转到dashboard
        localStorage.setItem('isLoggedIn', 'true')
        localStorage.setItem('username', formData.username)
        router.push('/')
      } else {
        setError('请输入用户名和密码')
        setLoading(false)
      }
    }, 1000)
  }

  return (
    <GlassCard glow className="w-full max-w-md p-8">
      <div className="space-y-6">
        {/* 标题 */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white">
            欢迎回来
          </h2>
          <p className="mt-2 text-sm text-gray-300">
            登录您的账户以继续
          </p>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/50 p-4">
            <p className="text-sm text-red-400">{error}</p>
          </div>
        )}

        {/* 登录表单 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 用户名/邮箱 */}
          <div>
            <label 
              htmlFor="username" 
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              用户名
            </label>
            <div className="relative">
              <input
                id="username"
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-gray-400 transition-all focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                placeholder="请输入用户名"
                disabled={loading}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                👤
              </span>
            </div>
          </div>

          {/* 密码 */}
          <div>
            <label 
              htmlFor="password" 
              className="mb-2 block text-sm font-medium text-gray-300"
            >
              密码
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full rounded-lg border border-white/20 bg-white/5 px-4 py-3 text-white placeholder-gray-400 transition-all focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30 pr-12"
                placeholder="请输入密码"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          {/* 记住我和忘记密码 */}
          <div className="flex items-center justify-between">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.rememberMe}
                onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                className="h-4 w-4 rounded border-white/20 bg-white/5 text-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
              <span className="text-sm text-gray-300">记住我</span>
            </label>
            <button
              type="button"
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              忘记密码？
            </button>
          </div>

          {/* 登录按钮 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:from-blue-700 hover:to-purple-700 hover:shadow-lg hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                登录中...
              </span>
            ) : (
              '登录'
            )}
          </button>
        </form>

        {/* 分隔线 */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/20" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-transparent px-2 text-gray-400">
              或者
            </span>
          </div>
        </div>

        {/* 注册入口 */}
        <p className="text-center text-sm text-gray-300">
          还没有账户？{' '}
          <button className="font-semibold text-blue-400 hover:text-blue-300 transition-colors">
            立即注册
          </button>
        </p>
      </div>
    </GlassCard>
  )
}
