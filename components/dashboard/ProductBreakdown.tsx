'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import type { ProductTonnageData } from '@/types/dashboard'

interface ProductBreakdownProps {
  data: ProductTonnageData[]
}

const COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', 
  '#ec4899', '#14b8a6', '#f97316', '#06b6d4', '#84cc16'
]

export function ProductBreakdown({ data }: ProductBreakdownProps) {
  const chartData = data.slice(0, 10).map((item, index) => ({
    name: item.productName,
    value: item.totalTonnage,
    fill: COLORS[index % COLORS.length]
  }))

  return (
    <Card className="col-span-4 lg:col-span-3">
      <CardHeader>
        <CardTitle>Product Breakdown</CardTitle>
        <CardDescription>
          Top 10 products by total tonnage
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => {
                const percentage = percent ? (percent * 100).toFixed(0) : '0'
                return `${name}: ${percentage}%`
              }}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value) => {
                if (value === undefined || value === null) return '-'
                if (typeof value === 'number') {
                  return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                }
                return value
              }}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}