import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI项目管理系统 - 智能化项目管理解决方案',
  description: 'AI驱动的智能项目管理系统，提供全生命周期追踪、成本智能分析、历史价格参考等功能，让项目管理更高效。',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
