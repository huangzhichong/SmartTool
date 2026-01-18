'use client'

import { useEffect } from 'react'
import AnimatedBackground from '@/components/landing/AnimatedBackground'
import LoginForm from '@/components/landing/LoginForm'
import FeatureCard from '@/components/landing/FeatureCard'
import GlassCard from '@/components/landing/GlassCard'

export default function LandingPage() {
  useEffect(() => {
    // 检查是否已登录
    const isLoggedIn = localStorage.getItem('isLoggedIn')
    if (isLoggedIn === 'true') {
      window.location.href = '/dashboard'
    }
  }, [])

  return (
    <div className="min-h-screen">
      <AnimatedBackground />

      {/* Hero区域 */}
      <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* 左侧：产品介绍 */}
            <div className="space-y-8 animate-fade-in-up">
              <div className="space-y-4">
                <div className="inline-block rounded-full bg-blue-500/20 border border-blue-500/50 px-4 py-2 text-sm text-blue-300">
                  🚀 AI驱动的智能管理
                </div>
                
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight">
                  AI项目
                  <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    管理系统
                  </span>
                </h1>
                
                <p className="text-xl text-gray-300 leading-relaxed">
                  智能化项目管理，让效率倍增。全生命周期追踪、AI驱动决策、精准成本控制。
                </p>
              </div>

              {/* 功能亮点 */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { icon: '📊', title: '智能分析', desc: 'AI驱动成本分析' },
                  { icon: '🎯', title: '精准控制', desc: '历史价格参考' },
                  { icon: '⚡', title: '高效管理', desc: '全生命周期追踪' },
                  { icon: '📈', title: '数据洞察', desc: '多维度统计' },
                ].map((item, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <h3 className="font-semibold text-white">{item.title}</h3>
                      <p className="text-sm text-gray-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA按钮 */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg overflow-hidden transition-all hover:from-blue-700 hover:to-purple-700 hover:shadow-lg hover:shadow-blue-500/30">
                  <span className="relative z-10 flex items-center justify-center">
                    立即开始使用
                    <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
                <button className="px-8 py-4 rounded-xl border border-white/20 text-white font-semibold text-lg hover:bg-white/10 transition-all">
                  了解更多
                </button>
              </div>
            </div>

            {/* 右侧：登录表单 */}
            <div className="flex justify-center lg:justify-end animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <LoginForm />
            </div>
          </div>
        </div>

        {/* 向下滚动提示 */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="flex flex-col items-center space-y-2 text-gray-400">
            <span className="text-sm">向下滚动</span>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </section>

      {/* 功能特性区域 */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* 标题 */}
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl sm:text-5xl font-bold text-white">
              强大的功能特性
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              专为现代项目管理打造，满足您的一切需求
            </p>
          </div>

          {/* 功能卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard
              icon="🎯"
              title="智能项目管理"
              description="全生命周期追踪，从立项到完工，实时掌控项目进度，让项目管理更简单高效。"
              delay={0}
            />
            <FeatureCard
              icon="💰"
              title="成本智能分析"
              description="AI驱动的成本分析，自动对比预算与实际成本，提供精准的成本控制建议。"
              delay={100}
            />
            <FeatureCard
              icon="📚"
              title="历史价格参考"
              description="智能匹配历史采购记录，提供精准的价格参考，帮助您做出更明智的决策。"
              delay={200}
            />
            <FeatureCard
              icon="📊"
              title="多维度统计"
              description="实时数据洞察，多维度统计分析，让数据驱动您的每一个决策。"
              delay={300}
            />
          </div>
        </div>
      </section>

      {/* 数据统计区域 */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <GlassCard className="p-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
              <div className="space-y-4">
                <div className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                  40%
                </div>
                <h3 className="text-xl font-semibold text-white">效率提升</h3>
                <p className="text-gray-400">相比传统管理方式</p>
              </div>
              <div className="space-y-4">
                <div className="text-6xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  30%
                </div>
                <h3 className="text-xl font-semibold text-white">成本降低</h3>
                <p className="text-gray-400">精准成本控制</p>
              </div>
              <div className="space-y-4">
                <div className="text-6xl font-bold bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">
                  85%
                </div>
                <h3 className="text-xl font-semibold text-white">项目成功率</h3>
                <p className="text-gray-400">数据驱动决策</p>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      {/* CTA区域 */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center space-y-8">
          <h2 className="text-4xl sm:text-5xl font-bold text-white">
            准备好开始了吗？
          </h2>
          <p className="text-xl text-gray-300">
            立即体验AI项目管理系统，让项目管理更智能、更高效
          </p>
          <button className="group relative px-12 py-5 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-xl overflow-hidden transition-all hover:from-blue-700 hover:to-purple-700 hover:shadow-2xl hover:shadow-blue-500/30">
            <span className="relative z-10 flex items-center justify-center">
              立即登录
              <span className="ml-3 transition-transform group-hover:translate-x-2">→</span>
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🚀</span>
              <span className="text-lg font-semibold text-white">AI项目管理系统</span>
            </div>
            
            <div className="flex items-center space-x-6">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                关于我们
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                联系方式
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                隐私政策
              </a>
            </div>

            <p className="text-sm text-gray-400">
              © 2026 AI项目管理系统. 保留所有权利.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
