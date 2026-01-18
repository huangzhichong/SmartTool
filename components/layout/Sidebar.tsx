'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useState } from 'react'

interface MenuItem {
  name: string
  path: string
  icon: string
  roles?: string[]
}

const menuItems: MenuItem[] = [
  { name: '首页', path: '/', icon: '🏠' },
  { name: '项目管理', path: '/projects', icon: '📊' },
  { name: '合同管理', path: '/contracts', icon: '📄' },
  { name: '采购项管理', path: '/purchase-items', icon: '🛒' },
  { name: '发票管理', path: '/invoices', icon: '🧾' },
  { name: '收付款管理', path: '/payments', icon: '💰' },
  { name: '历史采购记录', path: '/historical-items', icon: '📈' },
  { name: '用户管理', path: '/users', icon: '👥', roles: ['ADMIN'] },
  { name: '系统设置', path: '/settings', icon: '⚙️', roles: ['ADMIN'] },
]

interface SidebarProps {
  userRole?: string
  isOpen?: boolean
  onClose?: () => void
}

export default function Sidebar({ userRole = 'STAFF', isOpen = true, onClose }: SidebarProps) {
  const pathname = usePathname()

  // 根据用户角色过滤菜单
  const filteredMenuItems = menuItems.filter(item => {
    if (!item.roles) return true
    return item.roles.includes(userRole)
  })

  return (
    <>
      {/* 移动端遮罩层 */}
      {!isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
        />
      )}
      
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 h-screen w-64 border-r border-gray-200 bg-white transition-transform duration-300 dark:border-gray-700 dark:bg-gray-800',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto">
          {/* Logo区域 */}
          <div className="flex h-16 items-center border-b border-gray-200 px-6 dark:border-gray-700">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              AI项目管理系统
            </h1>
          </div>

          {/* 导航菜单 */}
          <nav className="flex-1 space-y-1 px-3 py-4">
            {filteredMenuItems.map((item) => {
              const isActive = pathname === item.path
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200'
                      : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  )}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>

          {/* 底部信息 */}
          <div className="border-t border-gray-200 p-4 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              © 2026 AI项目管理系统
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
