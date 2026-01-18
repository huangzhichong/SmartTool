'use client'

import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'
import { useState } from 'react'

interface User {
  id: string
  name?: string
  email: string
  role: string
  avatar?: string | null
  department?: string | null
}

interface DashboardContentProps {
  children: React.ReactNode
  user?: User | null
}

export default function DashboardContent({ children, user }: DashboardContentProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(true)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 侧边栏 */}
      <Sidebar 
        userRole={user?.role} 
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
      />
      
      {/* 主内容区 */}
      <div className="transition-all lg:ml-64">
        {/* 顶部栏 */}
        <Header 
          user={user} 
          onMenuToggle={() => setIsMenuOpen(!isMenuOpen)}
          isMenuOpen={isMenuOpen}
        />
        
        {/* 内容区域 */}
        <main className="mt-16 p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
