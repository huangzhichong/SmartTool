import { cn } from '@/lib/utils'
import React, { HTMLAttributes } from 'react'

interface GlassCardProps {
  children: React.ReactNode
  glow?: boolean
  className?: string
}

export default function GlassCard({ 
  children, 
  className,
  glow = false,
  ...props 
}: GlassCardProps & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'backdrop-blur-lg bg-gradient-to-br',
        'from-white/10 to-white/5',
        'border border-white/20',
        'rounded-2xl',
        'shadow-2xl',
        'transition-all duration-300',
        glow && 'hover:shadow-blue-500/25 hover:shadow-2xl hover:border-blue-400/50',
        className
      )}
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
      {...props}
    >
      {children}
    </div>
  )
}
