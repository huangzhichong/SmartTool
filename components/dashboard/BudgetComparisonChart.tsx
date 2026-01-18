'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatAmountWithSymbol } from '@/lib/utils'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface BudgetComparisonData {
  name: string
  budget: number
  actualCost: number
}

interface BudgetComparisonChartProps {
  data: BudgetComparisonData[]
}

export default function BudgetComparisonChart({ data }: BudgetComparisonChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>项目预算与成本对比</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => formatAmountWithSymbol(value / 10000).replace('¥', '')}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border bg-white p-3 shadow-md">
                      <p className="text-sm font-medium text-gray-900">
                        {payload[0].payload.name}
                      </p>
                      {payload.map((entry, index) => (
                        <p key={index} className="text-sm text-gray-600">
                          {entry.name}: {formatAmountWithSymbol(entry.value as number)}
                        </p>
                      ))}
                    </div>
                  )
                }
                return null
              }}
            />
            <Bar dataKey="budget" fill="#3b82f6" name="立项预算" radius={[4, 4, 0, 0]} />
            <Bar dataKey="actualCost" fill="#10b981" name="实际成本" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
