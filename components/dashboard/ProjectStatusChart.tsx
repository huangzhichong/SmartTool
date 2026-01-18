'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip, Legend } from 'recharts'

interface ProjectStatusData {
  name: string
  value: number
  color: string
}

interface ProjectStatusChartProps {
  data: ProjectStatusData[]
}

const statusColors = {
  '未审批': '#f59e0b',
  '立项通过': '#3b82f6',
  '建设中': '#10b981',
  '完成': '#6b7280',
}

export default function ProjectStatusChart({ data }: ProjectStatusChartProps) {
  const chartData = data.map(item => ({
    ...item,
    color: statusColors[item.name as keyof typeof statusColors] || '#8884d8'
  }))

  return (
    <Card>
      <CardHeader>
        <CardTitle>项目状态分布</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-white p-3 shadow-md">
                      <p className="text-sm font-medium text-gray-900">
                        {payload[0].name}
                      </p>
                      <p className="text-sm text-gray-600">
                        项目数: {payload[0].value}
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
