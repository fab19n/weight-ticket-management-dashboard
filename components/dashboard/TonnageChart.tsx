'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { VarianceData } from '@/types/dashboard'

interface TonnageChartProps {
  data: VarianceData[]
}

export function TonnageChart({ data }: TonnageChartProps) {
  return (
    <Card className="col-span-4">
      <CardHeader>
        <CardTitle>Tonnage Comparison (IN vs OUT)</CardTitle>
        <CardDescription>
          Monthly comparison of incoming and outgoing tonnage
        </CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="monthName" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value.toLocaleString()}`}
            />
            <Tooltip 
              formatter={(value) => {
                if (value === undefined || value === null) return '-'
                if (typeof value === 'number') {
                  return value.toLocaleString(undefined, { maximumFractionDigits: 2 })
                }
                return value
              }}
              labelStyle={{ color: '#000' }}
            />
            <Legend />
            <Bar dataKey="tonnageIn" fill="#10b981" name="Tonnage IN (MT)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="tonnageOut" fill="#3b82f6" name="Tonnage OUT (MT)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}