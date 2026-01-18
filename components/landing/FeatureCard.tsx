import { HTMLAttributes } from 'react'
import GlassCard from './GlassCard'

interface FeatureCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'className'> {
  icon: string
  title: string
  description: string
  delay?: number
}

export default function FeatureCard({ icon, title, description, delay = 0 }: FeatureCardProps) {
  return (
    <GlassCard 
      className="group transform transition-all duration-500 hover:scale-105 hover:-translate-y-2"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex flex-col items-start space-y-4 p-6">
        {/* 图标 */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 text-4xl transition-all duration-300 group-hover:scale-110 group-hover:from-blue-500/30 group-hover:to-purple-500/30">
          {icon}
        </div>

        {/* 标题 */}
        <h3 className="text-xl font-bold text-white transition-colors group-hover:text-blue-300">
          {title}
        </h3>

        {/* 描述 */}
        <p className="text-sm leading-relaxed text-gray-300">
          {description}
        </p>
      </div>
    </GlassCard>
  )
}
